import { Router } from 'express';
import { CommunityController } from '../controllers/community.controller';
import { validateUser } from '../middlewares/validateUser';
import { uploadMultiple } from '../middlewares/upload';
import { authenticate } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/admin';

const router = Router();
const communityController = new CommunityController();

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: Get all community posts
 *     description: Retrieves a paginated list of all community posts. Supports optional authentication to show like status for authenticated users.
 *     tags: [Community]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: "[OPTIONAL] Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: "[OPTIONAL] Number of posts per page (default: 20, max: 100)"
 *         example: 20
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *         description: "[OPTIONAL] User ID to check like status. If provided, shows isLiked for this user."
 *         example: "507f1f77bcf86cd799439010"
 *     responses:
 *       200:
 *         description: List of posts retrieved successfully. Each post includes author information with user ID.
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
 *                     posts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Post'
 *                       description: Array of posts, each containing author.userId, author.id, and likes array with user IDs
 *                     total:
 *                       type: integer
 *                       example: 150
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 8
 *             example:
 *               success: true
 *               data:
 *                 posts:
 *                   - id: "507f1f77bcf86cd799439011"
 *                     post_id: "507f1f77bcf86cd799439011"
 *                     author:
 *                       id: "507f1f77bcf86cd799439010"
 *                       name: "John Doe"
 *                       username: "johndoe"
 *                       profileImage: "/uploads/profiles/user123.jpg"
 *                     text: "Check out this amazing content!"
 *                     likes: ["507f1f77bcf86cd799439010", "507f1f77bcf86cd799439011"]
 *                     likesCount: 2
 *                     commentsCount: 5
 *                     resharesCount: 3
 *                     isLiked: true
 *                 total: 150
 *                 page: 1
 *                 totalPages: 8
 */
router.get('/', communityController.getPosts);

/**
 * @swagger
 * /posts/{id}:
 *   get:
 *     summary: Get a single post by ID
 *     description: Retrieves detailed information about a specific post including author details and original post if it's a reshare.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID"
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Post retrieved successfully. Includes author user ID and all user IDs who liked the post.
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
 *                     post:
 *                       $ref: '#/components/schemas/Post'
 *             example:
 *               success: true
 *               data:
 *                 post:
 *                   id: "507f1f77bcf86cd799439011"
 *                   post_id: "507f1f77bcf86cd799439011"
 *                   author:
 *                     id: "507f1f77bcf86cd799439010"
 *                     name: "John Doe"
 *                     username: "johndoe"
 *                     profileImage: "/uploads/profiles/user123.jpg"
 *                   text: "Check out this amazing content!"
 *                   likes: ["507f1f77bcf86cd799439010", "507f1f77bcf86cd799439011"]
 *                   likesCount: 2
 *       404:
 *         description: Post not found
 */
router.get('/:id', communityController.getPostById);

/**
 * @swagger
 * /posts:
 *   post:
 *     summary: Create a new post or reshare an existing post
 *     description: |
 *       Creates a new community post with support for multiple file types (photos, videos, audio, documents, PDFs).
 *       At least one of the following must be provided: text, photo, video, audio, document, or pdf.
 *       Text can be combined with any file attachments.
 *       
 *       **User Validation:** The `user_id` must exist in the database. This is validated before post creation.
 *       
 *       **Note:** To reshare a post, use the dedicated reshare endpoint: `POST /api/v1/posts/:id/reshare`
 *     tags: [Community]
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
 *                 description: "[OPTIONAL] Post text content. Can be combined with file attachments. Max 5000 characters."
 *                 example: "Check out this amazing content!"
 *               photo:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Image files (JPEG, PNG, GIF, WebP). Up to 10 photos allowed."
 *               video:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Video files (MP4, MOV, AVI, WebM). Up to 5 videos allowed."
 *               audio:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Audio files (MP3, WAV, OGG, AAC). Up to 5 audio files allowed."
 *               document:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Document files (DOC, DOCX, XLS, XLSX, TXT, CSV). Up to 10 documents allowed."
 *               pdf:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] PDF files. Up to 10 PDFs allowed."
 *     responses:
 *       201:
 *         description: Post created successfully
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
 *                   example: "Post created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439010"
 *                       description: "[REQUIRED] User ID from authenticated JWT token - validated against database"
 *                     post_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     author_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439010"
 *                       description: "Author user ID (same as user_id for new posts)"
 *                     likes_count:
 *                       type: integer
 *                       example: 0
 *                     comments_count:
 *                       type: integer
 *                       example: 0
 *                     reshares_count:
 *                       type: integer
 *                       example: 0
 *       400:
 *         description: Validation error - either text or at least one file is required
 *       401:
 *         description: Unauthorized - authentication required
 */
router.post(
  '/',
  uploadMultiple, // Must run first to parse multipart/form-data
  validateUser,   // Then validate user_id from parsed body
  communityController.createPost
);

/**
 * @swagger
 * /posts/{id}:
 *   put:
 *     summary: Update a post
 *     description: Updates an existing post. Only the post author can update their own posts. You can update text and/or add new files.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to update"
 *         example: "507f1f77bcf86cd799439011"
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
 *                 description: "[OPTIONAL] Updated post text content. Max 5000 characters."
 *                 example: "Updated post content"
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
 *         description: Post updated successfully
 *       403:
 *         description: Forbidden - you can only update your own posts
 *       404:
 *         description: Post not found
 */
router.put(
  '/:id',
  uploadMultiple, // Must run first to parse multipart/form-data
  validateUser,   // Then validate user_id from parsed body
  communityController.updatePost
);

/**
 * @swagger
 * /posts/{id}:
 *   delete:
 *     summary: Delete a post
 *     description: Deletes a post. Only the post author can delete their own posts. All comments on the post will also be deleted.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to delete"
 *         example: "507f1f77bcf86cd799439011"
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
 *         description: Post deleted successfully
 *       403:
 *         description: Forbidden - you can only delete your own posts
 *       404:
 *         description: Post not found
 */
router.delete('/:id', validateUser, communityController.deletePost);

/**
 * @swagger
 * /posts/{id}/like:
 *   post:
 *     summary: Like or unlike a post
 *     description: |
 *       Toggles the like status for a post. If the post is already liked, it will be unliked, and vice versa.
 *       
 *       **Authentication:** User ID is automatically extracted from the JWT token in the Authorization header.
 *       The user must exist in the database - this is validated before the like operation.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to like/unlike"
 *         example: "507f1f77bcf86cd799439011"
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
 *                       example: 42
 *                     is_liked:
 *                       type: boolean
 *                       example: true
 *       404:
 *         description: Post not found
 */
router.post('/:id/like', validateUser, communityController.toggleLike);

/**
 * @swagger
 * /posts/{id}/reshare:
 *   post:
 *     summary: Reshare a post with your opinion
 *     description: |
 *       Creates a reshare of an existing post. Similar to LinkedIn's reshare feature.
 *       You can add your own opinion/comment (reshareText) and optionally add new text or file attachments.
 *       At least one of the following must be provided: text, reshareText, photo, video, audio, document, or pdf.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Original Post ID to reshare (automatically used as originalPostId by backend - not required in request body)"
 *         example: "507f1f77bcf86cd799439011"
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
 *               reshareText:
 *                 type: string
 *                 description: "[OPTIONAL] Your opinion/comment about the reshared post. Max 2000 characters."
 *                 example: "I completely agree with this post!"
 *               text:
 *                 type: string
 *                 description: "[OPTIONAL] Additional text content. Max 5000 characters."
 *                 example: "Adding my thoughts here"
 *               photo:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Image files to add to the reshare"
 *               video:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Video files to add to the reshare"
 *               audio:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Audio files to add to the reshare"
 *               document:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Document files to add to the reshare"
 *               pdf:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] PDF files to add to the reshare"
 *     responses:
 *       201:
 *         description: Post reshared successfully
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
 *                   example: "Post reshared successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     post_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439012"
 *                     original_post_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     likes_count:
 *                       type: integer
 *                       example: 0
 *                     comments_count:
 *                       type: integer
 *                       example: 0
 *                     reshares_count:
 *                       type: integer
 *                       example: 0
 *       400:
 *         description: Validation error - either text, reshareText, or at least one file is required
 *       404:
 *         description: Original post not found
 */
router.post(
  '/:id/reshare',
  uploadMultiple, // Must run first to parse multipart/form-data
  validateUser,   // Then validate user_id from parsed body
  communityController.resharePost
);

/**
 * @swagger
 * /posts/{id}/comments:
 *   get:
 *     summary: Get comments for a post
 *     description: Retrieves a paginated list of comments for a specific post. Supports optional authentication to show like status.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to get comments for"
 *         example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: "[OPTIONAL] Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: "[OPTIONAL] Number of comments per page (default: 20, max: 100)"
 *         example: 20
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *         description: "[OPTIONAL] User ID to check like status. If provided, shows isLiked for this user."
 *         example: "507f1f77bcf86cd799439010"
 *     responses:
 *       200:
 *         description: Comments retrieved successfully. Each comment includes author user ID and all user IDs who liked the comment.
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
 *                     comments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Comment'
 *                       description: Array of comments, each containing author.id (user ID) and likes array with user IDs
 *                     total:
 *                       type: integer
 *                       example: 45
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *             example:
 *               success: true
 *               data:
 *                 comments:
 *                   - id: "507f1f77bcf86cd799439013"
 *                     post: "507f1f77bcf86cd799439011"
 *                     author:
 *                       id: "507f1f77bcf86cd799439010"
 *                       name: "Jane Doe"
 *                       username: "janedoe"
 *                       profileImage: "/uploads/profiles/user456.jpg"
 *                     text: "Great post!"
 *                     likes: ["507f1f77bcf86cd799439010"]
 *                     likesCount: 1
 *                     isLiked: false
 *                 total: 45
 *                 page: 1
 *                 totalPages: 3
 *       404:
 *         description: Post not found
 */
router.get('/:id/comments', communityController.getComments);

/**
 * @swagger
 * /posts/{id}/comments:
 *   post:
 *     summary: Add a comment to a post
 *     description: |
 *       Adds a new comment to a post. Supports multiple file types (photos, videos, audio, documents, PDFs).
 *       At least one of the following must be provided: text, photo, video, audio, document, or pdf.
 *       Text can be combined with any file attachments.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to add comment to"
 *         example: "507f1f77bcf86cd799439011"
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
 *                 description: "[OPTIONAL] Comment text content. Can be combined with file attachments. Max 2000 characters."
 *                 example: "Great post! I agree completely."
 *               photo:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Image files (JPEG, PNG, GIF, WebP). Up to 10 photos allowed."
 *               video:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Video files (MP4, MOV, AVI, WebM). Up to 5 videos allowed."
 *               audio:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Audio files (MP3, WAV, OGG, AAC). Up to 5 audio files allowed."
 *               document:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] Document files (DOC, DOCX, XLS, XLSX, TXT, CSV). Up to 10 documents allowed."
 *               pdf:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "[OPTIONAL] PDF files. Up to 10 PDFs allowed."
 *     responses:
 *       201:
 *         description: Comment added successfully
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
 *                   example: "Comment added successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     comment_id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439013"
 *                     likes_count:
 *                       type: integer
 *                       example: 0
 *       400:
 *         description: Validation error - either text or at least one file is required
 *       404:
 *         description: Post not found
 */
router.post(
  '/:id/comments',
  uploadMultiple, // Must run first to parse multipart/form-data
  validateUser,   // Then validate user_id from parsed body
  communityController.addComment
);

/**
 * @swagger
 * /posts/user/{user_id}:
 *   get:
 *     summary: Get all posts by user ID
 *     description: |
 *       Retrieves all posts created by a specific user with pagination.
 *       Supports optional current_user_id to show like status for the current user.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] User ID to get posts for"
 *         example: "507f1f77bcf86cd799439010"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: "[OPTIONAL] Page number for pagination (default: 1)"
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: "[OPTIONAL] Number of posts per page (default: 20, max: 100)"
 *         example: 20
 *       - in: query
 *         name: current_user_id
 *         schema:
 *           type: string
 *         description: "[OPTIONAL] Current user ID to check like status. If provided, shows isLiked for this user."
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Posts retrieved successfully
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
 *                     posts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Post'
 *                       description: Array of posts created by the specified user
 *                     total:
 *                       type: integer
 *                       example: 25
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 2
 *                     author:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "507f1f77bcf86cd799439010"
 *                         name:
 *                           type: string
 *                           example: "John Doe"
 *                         username:
 *                           type: string
 *                           example: "johndoe"
 *                         profileImage:
 *                           type: string
 *                           nullable: true
 *                           example: "/uploads/profiles/user123.jpg"
 *       404:
 *         description: User not found
 */
router.get('/user/:user_id', communityController.getPostsByUserId);

/**
 * @swagger
 * /posts/{id}/admin:
 *   delete:
 *     summary: Delete a post by admin
 *     description: Deletes a post by admin. No authentication required. All comments on the post will also be deleted.
 *     tags: [Community, New APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] Post ID to delete"
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Post deleted successfully by admin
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
 *                   example: Post deleted successfully by admin
 *       404:
 *         description: Post not found
 */
router.delete('/:id/admin', communityController.deletePostByAdmin);

export { router as communityRoutes };
