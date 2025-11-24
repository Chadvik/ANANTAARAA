import { Router } from 'express';
import { CommunityController } from '../controllers/community.controller';
import { validateUser } from '../middlewares/validateUser';
import { uploadMultiple } from '../middlewares/upload';

const router = Router();
const communityController = new CommunityController();

/**
 * @swagger
 * /comments/{id}:
 *   put:
 *     summary: Update a comment
 *     description: Updates an existing comment. Only the comment author can update their own comments. You can update text and/or add new files.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Comment ID to update"
 *         example: "507f1f77bcf86cd799439013"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *             properties:
 *               user_id:
 *                 type: string
 *                 description: "[REQUIRED] User ID - must exist in database"
 *                 example: "507f1f77bcf86cd799439010"
 *               text:
 *                 type: string
 *                 description: "[OPTIONAL] Updated comment text content. Max 2000 characters."
 *                 example: "Updated comment text"
 *               photo:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Additional image files to add"
 *               video:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Additional video files to add"
 *               audio:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Additional audio files to add"
 *               document:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Additional document files to add"
 *               pdf:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Additional PDF files to add"
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       403:
 *         description: Forbidden - you can only update your own comments
 *       404:
 *         description: Comment not found
 */
router.put(
  '/:id',
  uploadMultiple, // Must run first to parse multipart/form-data
  validateUser,   // Then validate user_id from parsed body
  communityController.updateComment
);

/**
 * @swagger
 * /comments/{id}:
 *   delete:
 *     summary: Delete a comment
 *     description: Deletes a comment. Only the comment author can delete their own comments.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Comment ID to delete"
 *         example: "507f1f77bcf86cd799439013"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *             properties:
 *               user_id:
 *                 type: string
 *                 description: "[REQUIRED] User ID - must exist in database"
 *                 example: "507f1f77bcf86cd799439010"
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       403:
 *         description: Forbidden - you can only delete your own comments
 *       404:
 *         description: Comment not found
 */
router.delete('/:id', validateUser, communityController.deleteComment);

/**
 * @swagger
 * /comments/{id}/like:
 *   post:
 *     summary: Like or unlike a comment
 *     description: |
 *       Toggles the like status for a comment. If the comment is already liked, it will be unliked, and vice versa.
 *       
 *       **User Validation:** The `user_id` must exist in the database. This is validated before the like operation.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Comment ID to like/unlike"
 *         example: "507f1f77bcf86cd799439013"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *             properties:
 *               user_id:
 *                 type: string
 *                 description: "[REQUIRED] User ID - must exist in database"
 *                 example: "507f1f77bcf86cd799439010"
 *     responses:
 *       200:
 *         description: Like status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     user_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439010"
 *                       description: "[REQUIRED] User ID from authenticated JWT token - validated against database"
 *                     new_like_count:
 *                       type: integer
 *                       example: 15
 *                     is_liked:
 *                       type: boolean
 *                       example: true
 *       404:
 *         description: Comment not found
 */
router.post('/:id/like', validateUser, communityController.toggleCommentLike);

export { router as commentsRoutes };

