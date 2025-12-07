import { Request, Response, NextFunction } from 'express';
import { firebaseService, NotificationPayload, NotificationOptions } from '../services/firebase.service';
import { asyncHandler, CustomError } from '../middlewares/errorHandler';
import { UserModel } from '../models/user.model';
import { userLocationService } from '../services/userLocation.service';

/**
 * Notification Controller
 * Handles HTTP requests/responses for push notification endpoints
 */

export class NotificationController {
  /**
   * Register/Update FCM token for a user
   * POST /api/v1/notifications/register-token
   */
  registerToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || (req as any).user?._id;
    const { fcm_token, latitude, longitude } = req.body;

    if (!userId) {
      throw new CustomError('User authentication required', 401);
    }

    if (!fcm_token || typeof fcm_token !== 'string') {
      throw new CustomError('FCM token is required', 400);
    }

    // Validate location if provided
    if (latitude !== undefined && (typeof latitude !== 'number' || latitude < -90 || latitude > 90)) {
      throw new CustomError('Invalid latitude. Must be a number between -90 and 90', 400);
    }

    if (longitude !== undefined && (typeof longitude !== 'number' || longitude < -180 || longitude > 180)) {
      throw new CustomError('Invalid longitude. Must be a number between -180 and 180', 400);
    }

    // Add token to user's FCM tokens array (avoid duplicates)
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Initialize fcmTokens array if it doesn't exist
    if (!user.fcmTokens) {
      user.fcmTokens = [];
    }

    // Add token if not already present
    if (!user.fcmTokens.includes(fcm_token)) {
      user.fcmTokens.push(fcm_token);
    }

    // Update location if provided
    if (latitude !== undefined && longitude !== undefined) {
      user.latitude = latitude;
      user.longitude = longitude;
      user.locationUpdatedAt = new Date();
      
      // Save location to Firebase Firestore
      try {
        await userLocationService.saveUserLocation(userId, latitude, longitude);
      } catch (err) {
        // Log error but don't fail the request
        console.error('[NotificationController] Failed to save location to Firestore:', err);
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'FCM token registered successfully',
      data: {
        token_count: user.fcmTokens.length,
        location_updated: latitude !== undefined && longitude !== undefined
      }
    });
  });

  /**
   * Remove FCM token from a user
   * POST /api/v1/notifications/remove-token
   */
  removeToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || (req as any).user?._id;
    const { fcm_token } = req.body;

    if (!userId) {
      throw new CustomError('User authentication required', 401);
    }

    if (!fcm_token || typeof fcm_token !== 'string') {
      throw new CustomError('FCM token is required', 400);
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Remove token from array
    if (user.fcmTokens && user.fcmTokens.length > 0) {
      user.fcmTokens = user.fcmTokens.filter(token => token !== fcm_token);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'FCM token removed successfully',
      data: {
        token_count: user.fcmTokens?.length || 0
      }
    });
  });

  /**
   * Send notification to a specific user
   * POST /api/v1/notifications/send-to-user
   */
  sendToUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { user_id, title, body, data, image_url, priority, sound, badge } = req.body;

    if (!user_id) {
      throw new CustomError('User ID is required', 400);
    }

    if (!title || !body) {
      throw new CustomError('Title and body are required', 400);
    }

    const user = await UserModel.findById(user_id).select('fcmTokens');
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    if (!user.fcmTokens || user.fcmTokens.length === 0) {
      throw new CustomError('User has no registered FCM tokens', 400);
    }

    const payload: NotificationPayload = {
      title,
      body,
      data: data || {},
      imageUrl: image_url
    };

    const options: NotificationOptions = {
      priority: priority || 'normal',
      sound: sound || 'default',
      badge: badge
    };

    // Send to all user's devices
    const response = await firebaseService.sendToMultipleDevices(
      user.fcmTokens,
      payload,
      options
    );

    res.status(200).json({
      success: true,
      message: 'Notification sent successfully',
      data: {
        success_count: response.successCount,
        failure_count: response.failureCount,
        total_tokens: user.fcmTokens.length
      }
    });
  });

  /**
   * Send notification to a specific device (by FCM token)
   * POST /api/v1/notifications/send-to-device
   */
  sendToDevice = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { fcm_token, title, body, data, image_url, priority, sound, badge } = req.body;

    if (!fcm_token) {
      throw new CustomError('FCM token is required', 400);
    }

    if (!title || !body) {
      throw new CustomError('Title and body are required', 400);
    }

    const payload: NotificationPayload = {
      title,
      body,
      data: data || {},
      imageUrl: image_url
    };

    const options: NotificationOptions = {
      priority: priority || 'normal',
      sound: sound || 'default',
      badge: badge
    };

    const messageId = await firebaseService.sendToDevice(fcm_token, payload, options);

    res.status(200).json({
      success: true,
      message: 'Notification sent successfully',
      data: {
        message_id: messageId
      }
    });
  });

  /**
   * Send notification to multiple users
   * POST /api/v1/notifications/send-to-users
   */
  sendToUsers = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { user_ids, title, body, data, image_url, priority, sound, badge } = req.body;

    if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
      throw new CustomError('User IDs array is required', 400);
    }

    if (!title || !body) {
      throw new CustomError('Title and body are required', 400);
    }

    // Fetch all users and collect their FCM tokens
    const users = await UserModel.find({ _id: { $in: user_ids } }).select('fcmTokens');
    const allTokens: string[] = [];

    users.forEach(user => {
      if (user.fcmTokens && user.fcmTokens.length > 0) {
        allTokens.push(...user.fcmTokens);
      }
    });

    if (allTokens.length === 0) {
      throw new CustomError('No FCM tokens found for the specified users', 400);
    }

    const payload: NotificationPayload = {
      title,
      body,
      data: data || {},
      imageUrl: image_url
    };

    const options: NotificationOptions = {
      priority: priority || 'normal',
      sound: sound || 'default',
      badge: badge
    };

    // Send in batches if more than 500 tokens
    let totalSuccess = 0;
    let totalFailure = 0;

    for (let i = 0; i < allTokens.length; i += 500) {
      const batch = allTokens.slice(i, i + 500);
      const response = await firebaseService.sendToMultipleDevices(batch, payload, options);
      totalSuccess += response.successCount;
      totalFailure += response.failureCount;
    }

    res.status(200).json({
      success: true,
      message: 'Notifications sent successfully',
      data: {
        success_count: totalSuccess,
        failure_count: totalFailure,
        total_tokens: allTokens.length,
        users_processed: users.length
      }
    });
  });

  /**
   * Send notification to a topic
   * POST /api/v1/notifications/send-to-topic
   */
  sendToTopic = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { topic, title, body, data, image_url, priority, sound, badge } = req.body;

    if (!topic) {
      throw new CustomError('Topic is required', 400);
    }

    if (!title || !body) {
      throw new CustomError('Title and body are required', 400);
    }

    const payload: NotificationPayload = {
      title,
      body,
      data: data || {},
      imageUrl: image_url
    };

    const options: NotificationOptions = {
      priority: priority || 'normal',
      sound: sound || 'default',
      badge: badge
    };

    const messageId = await firebaseService.sendToTopic(topic, payload, options);

    res.status(200).json({
      success: true,
      message: 'Notification sent to topic successfully',
      data: {
        message_id: messageId,
        topic: topic
      }
    });
  });

  /**
   * Subscribe user to a topic
   * POST /api/v1/notifications/subscribe-topic
   */
  subscribeToTopic = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || (req as any).user?._id;
    const { topic } = req.body;

    if (!userId) {
      throw new CustomError('User authentication required', 401);
    }

    if (!topic || typeof topic !== 'string') {
      throw new CustomError('Topic is required', 400);
    }

    const user = await UserModel.findById(userId).select('fcmTokens');
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    if (!user.fcmTokens || user.fcmTokens.length === 0) {
      throw new CustomError('User has no registered FCM tokens', 400);
    }

    await firebaseService.subscribeToTopic(user.fcmTokens, topic);

    res.status(200).json({
      success: true,
      message: `Subscribed to topic '${topic}' successfully`,
      data: {
        topic: topic,
        device_count: user.fcmTokens.length
      }
    });
  });

  /**
   * Unsubscribe user from a topic
   * POST /api/v1/notifications/unsubscribe-topic
   */
  unsubscribeFromTopic = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || (req as any).user?._id;
    const { topic } = req.body;

    if (!userId) {
      throw new CustomError('User authentication required', 401);
    }

    if (!topic || typeof topic !== 'string') {
      throw new CustomError('Topic is required', 400);
    }

    const user = await UserModel.findById(userId).select('fcmTokens');
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    if (!user.fcmTokens || user.fcmTokens.length === 0) {
      throw new CustomError('User has no registered FCM tokens', 400);
    }

    await firebaseService.unsubscribeFromTopic(user.fcmTokens, topic);

    res.status(200).json({
      success: true,
      message: `Unsubscribed from topic '${topic}' successfully`,
      data: {
        topic: topic,
        device_count: user.fcmTokens.length
      }
    });
  });
}

