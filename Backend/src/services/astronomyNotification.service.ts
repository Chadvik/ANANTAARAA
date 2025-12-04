import { config } from '../config';
import { astronomyService } from './astronomy.service';
import { UserModel } from '../models/user.model';
import { firebaseService } from './firebase.service';

/**
 * Fetch astronomy visibility for the default location and
 * send separate push notifications for each visible body.
 */
export const sendAstronomyVisibilityNotificationToAll = async (): Promise<void> => {
  const { defaultLat, defaultLon } = config.astronomyNotifications;

  const astroData = await astronomyService.fetchAndStore({
    lat: defaultLat,
    lon: defaultLon
  });

  const summaries = astroData.visibilitySummary || [];
  const visibleBodies = (astroData.visibleBodies || []).filter(b => b.visible);

  // Collect all FCM tokens from users
  const users = await UserModel.find({}).select('fcmTokens');
  const allTokens: string[] = [];

  for (const user of users) {
    if (user.fcmTokens && user.fcmTokens.length > 0) {
      allTokens.push(...user.fcmTokens);
    }
  }

  if (allTokens.length === 0) {
    if (config.nodeEnv === 'development') {
      console.warn('[AstronomyNotification] No FCM tokens found, skipping notification.');
    }
    return;
  }

  const options = {
    priority: 'high' as const,
    sound: 'default'
  };

  const count = Math.min(visibleBodies.length, summaries.length);

  for (let i = 0; i < count; i++) {
    const bodyInfo = visibleBodies[i];
    const summary = summaries[i];

    const payload = {
      title: bodyInfo.name,
      body: summary,
      data: {
        type: 'astronomy_visibility',
        bodyId: bodyInfo.id,
        bodyName: bodyInfo.name,
        date: astroData.date,
        lat: String(astroData.location.lat),
        lon: String(astroData.location.lon)
      }
    };

    // Send in batches of 500 for this body
    for (let j = 0; j < allTokens.length; j += 500) {
      const batch = allTokens.slice(j, j + 500);
      try {
        const response = await firebaseService.sendToMultipleDevices(batch, payload, options);
        console.log(
          `[AstronomyNotification] Sent visibility notification for ${bodyInfo.name} to batch: success=${response.successCount}, failure=${response.failureCount}`
        );
      } catch (err) {
        console.error(
          `[AstronomyNotification] Failed to send notification batch for ${bodyInfo.name}:`,
          err
        );
      }
    }
  }
};

/**
 * Start a simple in-process scheduler that runs every N milliseconds
 * (default 5 minutes) to broadcast astronomy visibility updates.
 */
export const startAstronomyNotificationScheduler = (): void => {
  if (config.nodeEnv === 'test') return;

  const intervalMs = config.astronomyNotifications.intervalMs;

  console.log(
    `[AstronomyNotification] Scheduler started: every ${Math.round(
      intervalMs / 60000
    )} minutes for lat=${config.astronomyNotifications.defaultLat}, lon=${
      config.astronomyNotifications.defaultLon
    }`
  );

  setInterval(() => {
    sendAstronomyVisibilityNotificationToAll().catch(err => {
      console.error('[AstronomyNotification] Error during scheduled run:', err);
    });
  }, intervalMs);
};


