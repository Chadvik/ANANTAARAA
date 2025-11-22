import { Router } from 'express';
import { ProfileController } from '../controllers/profile.controller';
import { authenticate } from '../middlewares/auth';

/**
 * Profile Routes
 * Handles profile management endpoints
 */

const router = Router();
const profileController = new ProfileController();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /profile/upload-photo:
 *   post:
 *     summary: Upload profile photo
 *     description: Uploads a profile picture for the authenticated user
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image_file
 *             properties:
 *               image_file:
 *                 type: string
 *                 format: binary
 *                 description: Image file (JPEG, PNG)
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile photo uploaded successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     profile_url:
 *                       type: string
 *                       example: /uploads/profiles/user123_1234567890.jpg
 *       401:
 *         description: Unauthorized
 */
router.post('/upload-photo', profileController.uploadPhoto);

export { router as profileRoutes };

