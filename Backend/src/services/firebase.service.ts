import admin from 'firebase-admin';
import { config } from '../config';
import { CustomError } from '../middlewares/errorHandler';

/**
 * Firebase Cloud Messaging Service
 * Handles push notifications via Firebase Cloud Messaging (FCM)
 */

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

export interface NotificationOptions {
  priority?: 'high' | 'normal';
  sound?: string;
  badge?: number;
  clickAction?: string;
}

export class FirebaseService {
  private app: admin.app.App | null = null;

  constructor() {
    // Initialize Firebase Admin SDK if credentials are provided
    if (this.isConfigured()) {
      try {
        let credential: admin.credential.Credential;

        if (config.firebase.serviceAccountPath) {
          // Use service account file path
          credential = admin.credential.cert(config.firebase.serviceAccountPath);
        } else if (config.firebase.privateKey && config.firebase.clientEmail && config.firebase.projectId) {
          // Use environment variables
          credential = admin.credential.cert({
            projectId: config.firebase.projectId,
            privateKey: config.firebase.privateKey,
            clientEmail: config.firebase.clientEmail
          });
        } else {
          throw new Error('Firebase credentials not properly configured');
        }

        this.app = admin.initializeApp({
          credential: credential,
          projectId: config.firebase.projectId
        });

        console.log('✅ Firebase Admin SDK initialized successfully');
      } catch (error: any) {
        console.error('❌ Firebase Admin SDK initialization failed:', error.message);
        this.app = null;
      }
    }
  }

  /**
   * Send push notification to a single device
   * @param fcmToken - FCM registration token of the target device
   * @param payload - Notification payload (title, body, data, etc.)
   * @param options - Additional notification options
   * @returns Promise with message ID
   */
  async sendToDevice(
    fcmToken: string,
    payload: NotificationPayload,
    options?: NotificationOptions
  ): Promise<string> {
    if (!this.app) {
      throw new CustomError(
        'Firebase is not configured. Please set Firebase credentials in .env',
        500
      );
    }

    if (!fcmToken || typeof fcmToken !== 'string') {
      throw new CustomError('Invalid FCM token provided', 400);
    }

    const message: admin.messaging.Message = {
      token: fcmToken,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl
      },
      data: payload.data ? this.convertDataToString(payload.data) : undefined,
      android: {
        priority: options?.priority === 'high' ? 'high' : 'normal',
        notification: {
          sound: options?.sound || 'default',
          channelId: 'default',
          priority: options?.priority === 'high' ? 'high' : 'normal'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: options?.sound || 'default',
            badge: options?.badge,
            contentAvailable: true
          }
        }
      },
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.imageUrl,
          badge: payload.imageUrl
        }
      }
    };

    try {
      const response = await admin.messaging().send(message);
      console.log(`✅ Push notification sent successfully. Message ID: ${response}`);
      
      if (config.nodeEnv === 'development') {
        console.log(`[Firebase] Notification sent to token: ${fcmToken.substring(0, 20)}...`);
      }

      return response;
    } catch (error: any) {
      console.error('❌ Firebase notification sending failed:', error);

      // Handle specific Firebase errors
      if (error.code === 'messaging/invalid-registration-token' || 
          error.code === 'messaging/registration-token-not-registered') {
        throw new CustomError('Invalid or unregistered FCM token', 400);
      } else if (error.code === 'messaging/invalid-argument') {
        throw new CustomError('Invalid notification payload', 400);
      } else {
        throw new CustomError(`Failed to send notification: ${error.message}`, 500);
      }
    }
  }

  /**
   * Send push notification to multiple devices
   * @param fcmTokens - Array of FCM registration tokens
   * @param payload - Notification payload
   * @param options - Additional notification options
   * @returns Promise with batch response
   */
  async sendToMultipleDevices(
    fcmTokens: string[],
    payload: NotificationPayload,
    options?: NotificationOptions
  ): Promise<admin.messaging.BatchResponse> {
    if (!this.app) {
      throw new CustomError(
        'Firebase is not configured. Please set Firebase credentials in .env',
        500
      );
    }

    if (!fcmTokens || !Array.isArray(fcmTokens) || fcmTokens.length === 0) {
      throw new CustomError('Invalid FCM tokens array provided', 400);
    }

    // Limit to 500 tokens per batch (Firebase limit)
    if (fcmTokens.length > 500) {
      throw new CustomError('Maximum 500 tokens allowed per batch', 400);
    }

    const message: admin.messaging.MulticastMessage = {
      tokens: fcmTokens,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl
      },
      data: payload.data ? this.convertDataToString(payload.data) : undefined,
      android: {
        priority: options?.priority === 'high' ? 'high' : 'normal',
        notification: {
          sound: options?.sound || 'default',
          channelId: 'default',
          priority: options?.priority === 'high' ? 'high' : 'normal'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: options?.sound || 'default',
            badge: options?.badge,
            contentAvailable: true
          }
        }
      },
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.imageUrl,
          badge: payload.imageUrl
        }
      }
    };

    try {
      const response = await admin.messaging().sendEachForMulticast(message);
      console.log(`✅ Push notifications sent. Success: ${response.successCount}, Failed: ${response.failureCount}`);
      
      if (config.nodeEnv === 'development') {
        console.log(`[Firebase] Batch notification sent to ${fcmTokens.length} devices`);
      }

      return response;
    } catch (error: any) {
      console.error('❌ Firebase batch notification sending failed:', error);
      throw new CustomError(`Failed to send batch notifications: ${error.message}`, 500);
    }
  }

  /**
   * Send push notification to a topic
   * @param topic - Topic name (e.g., 'all-users', 'premium-users')
   * @param payload - Notification payload
   * @param options - Additional notification options
   * @returns Promise with message ID
   */
  async sendToTopic(
    topic: string,
    payload: NotificationPayload,
    options?: NotificationOptions
  ): Promise<string> {
    if (!this.app) {
      throw new CustomError(
        'Firebase is not configured. Please set Firebase credentials in .env',
        500
      );
    }

    if (!topic || typeof topic !== 'string') {
      throw new CustomError('Invalid topic name provided', 400);
    }

    const message: admin.messaging.Message = {
      topic: topic,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl
      },
      data: payload.data ? this.convertDataToString(payload.data) : undefined,
      android: {
        priority: options?.priority === 'high' ? 'high' : 'normal',
        notification: {
          sound: options?.sound || 'default',
          channelId: 'default'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: options?.sound || 'default',
            badge: options?.badge
          }
        }
      }
    };

    try {
      const response = await admin.messaging().send(message);
      console.log(`✅ Push notification sent to topic '${topic}'. Message ID: ${response}`);
      return response;
    } catch (error: any) {
      console.error('❌ Firebase topic notification sending failed:', error);
      throw new CustomError(`Failed to send topic notification: ${error.message}`, 500);
    }
  }

  /**
   * Subscribe devices to a topic
   * @param tokens - Array of FCM tokens
   * @param topic - Topic name
   */
  async subscribeToTopic(tokens: string[], topic: string): Promise<void> {
    if (!this.app) {
      throw new CustomError('Firebase is not configured', 500);
    }

    try {
      const response = await admin.messaging().subscribeToTopic(tokens, topic);
      console.log(`✅ Subscribed ${response.successCount} devices to topic '${topic}'`);
      if (response.failureCount > 0) {
        console.warn(`⚠️  Failed to subscribe ${response.failureCount} devices`);
      }
    } catch (error: any) {
      console.error('❌ Failed to subscribe to topic:', error);
      throw new CustomError(`Failed to subscribe to topic: ${error.message}`, 500);
    }
  }

  /**
   * Unsubscribe devices from a topic
   * @param tokens - Array of FCM tokens
   * @param topic - Topic name
   */
  async unsubscribeFromTopic(tokens: string[], topic: string): Promise<void> {
    if (!this.app) {
      throw new CustomError('Firebase is not configured', 500);
    }

    try {
      const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);
      console.log(`✅ Unsubscribed ${response.successCount} devices from topic '${topic}'`);
      if (response.failureCount > 0) {
        console.warn(`⚠️  Failed to unsubscribe ${response.failureCount} devices`);
      }
    } catch (error: any) {
      console.error('❌ Failed to unsubscribe from topic:', error);
      throw new CustomError(`Failed to unsubscribe from topic: ${error.message}`, 500);
    }
  }

  /**
   * Convert data object to string format (FCM requirement)
   * @param data - Data object
   * @returns Data object with string values
   */
  private convertDataToString(data: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = String(value);
    }
    return result;
  }

  /**
   * Verify if Firebase is properly configured
   */
  isConfigured(): boolean {
    return !!(
      config.firebase.projectId &&
      (config.firebase.serviceAccountPath ||
        (config.firebase.privateKey && config.firebase.clientEmail))
    );
  }
}

// Export singleton instance
export const firebaseService = new FirebaseService();

