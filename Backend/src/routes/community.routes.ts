import { Router } from 'express';
import { CommunityController } from '../controllers/community.controller';
import { authenticate, optionalAuth } from '../middlewares/auth';
import { body } from 'express-validator';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const communityController = new CommunityController();

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: Get community posts
 *     description: Retrieves the global feed of community posts
 *     tags: [Community]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: "[OPTIONAL] Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: "[OPTIONAL] Number of posts per page (default: 20)"
 *         example: 20
 *     responses:
 *       200:
 *         description: List of posts
 */
router.get('/', optionalAuth, communityController.getPosts);

/**
 * @swagger
 * /posts:
 *   post:
 *     summary: Create a post
 *     description: Creates a new community post
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 description: "[REQUIRED] Post content/text. Must not be empty."
 *                 example: "This is my post content"
 *               media_url:
 *                 type: string
 *                 description: "[OPTIONAL] URL or reference to media (image/video). If not provided, post will be text-only."
 *                 example: "https://example.com/image.jpg"
 *     responses:
 *       201:
 *         description: Post created
 */
router.post(
  '/',
  authenticate,
  validateRequest([body('content').notEmpty().withMessage('Content is required')]),
  communityController.createPost
);

/**
 * @swagger
 * /posts/{id}/like:
 *   post:
 *     summary: Like/Unlike a post
 *     description: Toggles the like status
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to like/unlike"
 *     responses:
 *       200:
 *         description: Like status updated
 */
router.post('/:id/like', authenticate, communityController.toggleLike);

/**
 * @swagger
 * /posts/{id}/comments:
 *   get:
 *     summary: Get post comments
 *     description: Retrieves comments for a specific post
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to get comments for"
 *     responses:
 *       200:
 *         description: List of comments
 */
router.get('/:id/comments', communityController.getComments);

/**
 * @swagger
 * /posts/{id}/comments:
 *   post:
 *     summary: Add a comment
 *     description: Adds a new comment to a post
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to add comment to"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 description: "[REQUIRED] Comment content/text. Must not be empty."
 *                 example: "This is my comment"
 *     responses:
 *       201:
 *         description: Comment created
 */
router.post(
  '/:id/comments',
  authenticate,
  validateRequest([body('content').notEmpty().withMessage('Content is required')]),
  communityController.addComment
);

export { router as communityRoutes };

