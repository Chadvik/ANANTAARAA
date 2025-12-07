import { config } from '../config';
import { astronomyService } from './astronomy.service';
import { UserModel } from '../models/user.model';
import { firebaseService } from './firebase.service';
import { userLocationService } from './userLocation.service';

/**
 * Location key for grouping users by location (rounded to 2 decimal places for grouping)
 */
function getLocationKey(lat: number, lon: number): string {
  // Validate inputs
  if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) {
    throw new Error(`Invalid location coordinates: lat=${lat}, lon=${lon}`);
  }
  // Round to 2 decimal places (~1.1km precision) to group nearby users
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

/**
 * Fetch astronomy visibility for each user's location and
 * send separate push notifications for each visible body.
 * Uses current date for API calls.
 */
export const sendAstronomyVisibilityNotificationToAll = async (): Promise<void> => {
  // Get current date (YYYY-MM-DD)
  const currentDate = new Date().toISOString().slice(0, 10);
  
  // Get all users with FCM tokens and location data
  const users = await UserModel.find({
    fcmTokens: { $exists: true, $ne: [] }
  }).select('_id fcmTokens latitude longitude');

  if (users.length === 0) {
    if (config.nodeEnv === 'development') {
      console.warn('[AstronomyNotification] No users with FCM tokens found, skipping notification.');
    }
    return;
  }

  // Group users by location to avoid duplicate API calls
  const locationGroups = new Map<string, {
    lat: number;
    lon: number;
    tokens: string[];
    userIds: string[];
  }>();

  const { defaultLat, defaultLon } = config.astronomyNotifications;

  for (const user of users) {
    if (!user.fcmTokens || user.fcmTokens.length === 0) continue;

    // Use user's location if available, otherwise use default
    let lat: number | null = null;
    let lon: number | null = null;

    // Check MongoDB first
    if (user.latitude != null && user.longitude != null && 
        !isNaN(user.latitude) && !isNaN(user.longitude)) {
      lat = user.latitude;
      lon = user.longitude;
    } else {
      // Try to get from Firestore
      try {
        const firestoreLocation = await userLocationService.getUserLocation(user._id.toString());
        if (firestoreLocation && 
            firestoreLocation.latitude != null && 
            firestoreLocation.longitude != null &&
            !isNaN(firestoreLocation.latitude) && 
            !isNaN(firestoreLocation.longitude)) {
          lat = firestoreLocation.latitude;
          lon = firestoreLocation.longitude;
        }
      } catch (err) {
        console.warn(`[AstronomyNotification] Failed to get location from Firestore for user ${user._id}:`, err);
      }
    }

    // Fallback to default location if still null
    if (lat == null || lon == null) {
      lat = defaultLat;
      lon = defaultLon;
    }

    // Validate final values before using
    if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) {
      console.warn(`[AstronomyNotification] Invalid location for user ${user._id}, skipping`);
      continue;
    }

    const locationKey = getLocationKey(lat, lon);
    
    if (!locationGroups.has(locationKey)) {
      locationGroups.set(locationKey, {
        lat,
        lon,
        tokens: [],
        userIds: []
      });
    }

    const group = locationGroups.get(locationKey)!;
    group.tokens.push(...user.fcmTokens);
    group.userIds.push(user._id.toString());
  }

  if (locationGroups.size === 0) {
    if (config.nodeEnv === 'development') {
      console.warn('[AstronomyNotification] No valid locations found, skipping notification.');
    }
    return;
  }

  const options = {
    priority: 'high' as const,
    sound: 'default'
  };

  // Process each location group
  for (const [locationKey, group] of locationGroups.entries()) {
    try {
      // Fetch astronomy data for this location using current date
      const astroData = await astronomyService.fetchAndStore({
        lat: group.lat,
        lon: group.lon,
        date: currentDate
      });

      const summaries = astroData.visibilitySummary || [];
      const visibleBodies = (astroData.visibleBodies || []).filter(b => b.visible);

      if (visibleBodies.length === 0 || summaries.length === 0) {
        if (config.nodeEnv === 'development') {
          console.log(`[AstronomyNotification] No visible bodies for location ${locationKey}`);
        }
        continue;
      }

      const count = Math.min(visibleBodies.length, summaries.length);

      // Send notification for each visible body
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
        for (let j = 0; j < group.tokens.length; j += 500) {
          const batch = group.tokens.slice(j, j + 500);
          try {
            const response = await firebaseService.sendToMultipleDevices(batch, payload, options);
            console.log(
              `[AstronomyNotification] Sent visibility notification for ${bodyInfo.name} at location ${locationKey} (${group.userIds.length} users): success=${response.successCount}, failure=${response.failureCount}`
            );
          } catch (err) {
            console.error(
              `[AstronomyNotification] Failed to send notification batch for ${bodyInfo.name} at location ${locationKey}:`,
              err
            );
          }
        }
      }
    } catch (err) {
      console.error(
        `[AstronomyNotification] Error processing location ${locationKey} (${group.userIds.length} users):`,
        err
      );
    }
  }

  console.log(
    `[AstronomyNotification] Completed daily notification run for ${locationGroups.size} location(s) on ${currentDate}`
  );
};

/**
 * Start a scheduler that runs every N milliseconds (default 5 minutes)
 * to broadcast astronomy visibility updates.
 * Uses each user's current location dynamically and current date for API calls.
 */
export const startAstronomyNotificationScheduler = (): void => {
  if (config.nodeEnv === 'test') return;

  const intervalMs = config.astronomyNotifications.intervalMs;

  console.log(
    `[AstronomyNotification] Scheduler started: every ${Math.round(
      intervalMs / 60000
    )} minutes (using dynamic user locations and current date)`
  );

  setInterval(() => {
    sendAstronomyVisibilityNotificationToAll().catch(err => {
      console.error('[AstronomyNotification] Error during scheduled run:', err);
    });
  }, intervalMs);
};


