import { Router } from 'express';
import { body } from 'express-validator';
import { NotificationController } from '../controllers/notification.controller';
import { validateRequest } from '../middlewares/validation';
import { authenticate } from '../middlewares/auth';

/**
 * Notification Routes
 * Handles push notification endpoints via Firebase Cloud Messaging
 */

const router = Router();
const notificationController = new NotificationController();

/**
 * @swagger
 * /notifications/register-token:
 *   post:
 *     summary: Register FCM token for authenticated user
 *     description: Registers or updates the FCM token for the authenticated user. Users can have multiple tokens (multiple devices).
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fcm_token
 *             properties:
 *               fcm_token:
 *                 type: string
 *                 description: FCM registration token from the mobile device
 *                 example: "dK3x9mP2QrS:APA91bH..."
 *               latitude:
 *                 type: number
 *                 description: User's current location latitude (optional)
 *                 example: 28.6139
 *               longitude:
 *                 type: number
 *                 description: User's current location longitude (optional)
 *                 example: 77.2090
 *     responses:
 *       200:
 *         description: Token registered successfully
 *       400:
 *         description: Invalid token or missing token
 *       401:
 *         description: Unauthorized - authentication required
 */
router.post(
  '/register-token',
  authenticate,
  validateRequest([
    body('fcm_token')
      .notEmpty()
      .withMessage('FCM token is required')
      .isString()
      .withMessage('FCM token must be a string'),
    body('latitude')
      .optional()
      .isFloat({ min: -90, max: 90 })
      .withMessage('Latitude must be a number between -90 and 90'),
    body('longitude')
      .optional()
      .isFloat({ min: -180, max: 180 })
      .withMessage('Longitude must be a number between -180 and 180')
  ]),
  notificationController.registerToken
);

/**
 * @swagger
 * /notifications/remove-token:
 *   post:
 *     summary: Remove FCM token for authenticated user
 *     description: Removes an FCM token from the user's registered tokens (e.g., when user logs out or uninstalls app).
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fcm_token
 *             properties:
 *               fcm_token:
 *                 type: string
 *                 description: FCM token to remove
 *     responses:
 *       200:
 *         description: Token removed successfully
 *       400:
 *         description: Invalid token
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/remove-token',
  authenticate,
  validateRequest([
    body('fcm_token')
      .notEmpty()
      .withMessage('FCM token is required')
      .isString()
      .withMessage('FCM token must be a string')
  ]),
  notificationController.removeToken
);

/**
 * @swagger
 * /notifications/send-to-user:
 *   post:
 *     summary: Send notification to a specific user
 *     description: Sends a push notification to all devices registered for a specific user.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - title
 *               - body
 *             properties:
 *               user_id:
 *                 type: string
 *                 description: Target user ID
 *               title:
 *                 type: string
 *                 description: Notification title
 *               body:
 *                 type: string
 *                 description: Notification body/message
 *               data:
 *                 type: object
 *                 description: Additional data payload (key-value pairs)
 *               image_url:
 *                 type: string
 *                 description: URL of notification image
 *               priority:
 *                 type: string
 *                 enum: [high, normal]
 *                 default: normal
 *               sound:
 *                 type: string
 *                 default: default
 *               badge:
 *                 type: number
 *                 description: Badge count for iOS
 *     responses:
 *       200:
 *         description: Notification sent successfully
 *       400:
 *         description: Invalid request or user has no tokens
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/send-to-user',
  authenticate,
  validateRequest([
    body('user_id').notEmpty().withMessage('User ID is required'),
    body('title').notEmpty().withMessage('Title is required'),
    body('body').notEmpty().withMessage('Body is required'),
    body('priority').optional().isIn(['high', 'normal']).withMessage('Priority must be "high" or "normal"')
  ]),
  notificationController.sendToUser
);

/**
 * @swagger
 * /notifications/send-to-device:
 *   post:
 *     summary: Send notification to a specific device
 *     description: Sends a push notification directly to a device using its FCM token.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fcm_token
 *               - title
 *               - body
 *             properties:
 *               fcm_token:
 *                 type: string
 *                 description: FCM token of the target device
 *               title:
 *                 type: string
 *                 description: Notification title
 *               body:
 *                 type: string
 *                 description: Notification body
 *               data:
 *                 type: object
 *                 description: Additional data payload
 *               image_url:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [high, normal]
 *               sound:
 *                 type: string
 *               badge:
 *                 type: number
 *     responses:
 *       200:
 *         description: Notification sent successfully
 *       400:
 *         description: Invalid request
 */
router.post(
  '/send-to-device',
  authenticate,
  validateRequest([
    body('fcm_token').notEmpty().withMessage('FCM token is required'),
    body('title').notEmpty().withMessage('Title is required'),
    body('body').notEmpty().withMessage('Body is required')
  ]),
  notificationController.sendToDevice
);

/**
 * @swagger
 * /notifications/send-to-users:
 *   post:
 *     summary: Send notification to multiple users
 *     description: Sends a push notification to multiple users at once.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_ids
 *               - title
 *               - body
 *             properties:
 *               user_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *               data:
 *                 type: object
 *               image_url:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [high, normal]
 *               sound:
 *                 type: string
 *               badge:
 *                 type: number
 *     responses:
 *       200:
 *         description: Notifications sent successfully
 */
router.post(
  '/send-to-users',
  authenticate,
  validateRequest([
    body('user_ids')
      .isArray({ min: 1 })
      .withMessage('User IDs array is required and must not be empty'),
    body('title').notEmpty().withMessage('Title is required'),
    body('body').notEmpty().withMessage('Body is required')
  ]),
  notificationController.sendToUsers
);

/**
 * @swagger
 * /notifications/send-to-topic:
 *   post:
 *     summary: Send notification to a topic
 *     description: Sends a push notification to all devices subscribed to a topic.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - topic
 *               - title
 *               - body
 *             properties:
 *               topic:
 *                 type: string
 *                 description: Topic name (e.g., "all-users", "premium-users")
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *               data:
 *                 type: object
 *               image_url:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [high, normal]
 *               sound:
 *                 type: string
 *               badge:
 *                 type: number
 *     responses:
 *       200:
 *         description: Notification sent to topic successfully
 */
router.post(
  '/send-to-topic',
  authenticate,
  validateRequest([
    body('topic').notEmpty().withMessage('Topic is required'),
    body('title').notEmpty().withMessage('Title is required'),
    body('body').notEmpty().withMessage('Body is required')
  ]),
  notificationController.sendToTopic
);

/**
 * @swagger
 * /notifications/subscribe-topic:
 *   post:
 *     summary: Subscribe user to a topic
 *     description: Subscribes all of the authenticated user's devices to a topic.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - topic
 *             properties:
 *               topic:
 *                 type: string
 *                 description: Topic name to subscribe to
 *     responses:
 *       200:
 *         description: Subscribed to topic successfully
 *       400:
 *         description: User has no registered tokens
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/subscribe-topic',
  authenticate,
  validateRequest([
    body('topic')
      .notEmpty()
      .withMessage('Topic is required')
      .isString()
      .withMessage('Topic must be a string')
  ]),
  notificationController.subscribeToTopic
);

/**
 * @swagger
 * /notifications/unsubscribe-topic:
 *   post:
 *     summary: Unsubscribe user from a topic
 *     description: Unsubscribes all of the authenticated user's devices from a topic.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - topic
 *             properties:
 *               topic:
 *                 type: string
 *                 description: Topic name to unsubscribe from
 *     responses:
 *       200:
 *         description: Unsubscribed from topic successfully
 *       400:
 *         description: User has no registered tokens
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/unsubscribe-topic',
  authenticate,
  validateRequest([
    body('topic')
      .notEmpty()
      .withMessage('Topic is required')
      .isString()
      .withMessage('Topic must be a string')
  ]),
  notificationController.unsubscribeFromTopic
);

export { router as notificationRoutes };

