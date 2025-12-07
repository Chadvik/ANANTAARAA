import { Request, Response } from 'express';
import { CommunityService } from '../services/community.service';
import { asyncHandler } from '../middlewares/errorHandler';
import path from 'path';
import fs from 'fs';
import mime from 'mime-types';

/**
 * Community Controller
 * Handles HTTP requests for community features (posts, comments, likes, reshares)
 */

export class CommunityController {
  private communityService: CommunityService;

  constructor() {
    this.communityService = new CommunityService();
  }

  /**
   * Get all posts with pagination
   * GET /api/v1/posts
   */
  getPosts = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, user_id } = req.query;
    const userId = user_id as string | undefined;
    
    const result = await this.communityService.getPosts(
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20,
      userId
    );
    
    res.json({
      success: true,
      data: result
    });
  });

  /**
   * Get a single post by ID
   * GET /api/v1/posts/:id
   */
  getPostById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { user_id } = req.query;
    const userId = user_id as string | undefined;
    
    const post = await this.communityService.getPostById(id, userId);
    
    res.json({
      success: true,
      data: { post }
    });
  });

  /**
   * Create a new post
   * POST /api/v1/posts
   */
  createPost = asyncHandler(async (req: Request, res: Response) => {
    // Get user_id from request body (validated by middleware)
    const userId = req.body.user_id;
    
    if (!userId) {
      throw new Error('user_id is required in request body');
    }

    const { text } = req.body;
    
    // Collect all files from different fields
    const files: Express.Multer.File[] = [];
    if (req.files) {
      const fileFields = req.files as { [fieldname: string]: Express.Multer.File[] };
      Object.values(fileFields).forEach(fieldFiles => {
        if (Array.isArray(fieldFiles)) {
          files.push(...fieldFiles);
        } else {
          files.push(fieldFiles);
        }
      });
    }
    
    const post = await this.communityService.createPost(
      userId,
      text,
      files.length > 0 ? files : undefined
    );
    
    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: {
        user_id: userId,
        post_id: post.id,
        author_id: post.author instanceof Object ? (post.author as any)._id?.toString() || post.author.toString() : post.author.toString(),
        likes_count: post.likesCount,
        comments_count: post.commentsCount,
        reshares_count: post.resharesCount
      }
    });
  });

  /**
   * Update a post
   * PUT /api/v1/posts/:id
   */
  updatePost = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    const { text } = req.body;
    
    // Collect all files from different fields
    const files: Express.Multer.File[] = [];
    if (req.files) {
      const fileFields = req.files as { [fieldname: string]: Express.Multer.File[] };
      Object.values(fileFields).forEach(fieldFiles => {
        if (Array.isArray(fieldFiles)) {
          files.push(...fieldFiles);
        } else {
          files.push(fieldFiles);
        }
      });
    }
    
    const post = await this.communityService.updatePost(
      userId,
      id,
      text,
      files.length > 0 ? files : undefined
    );
    
    res.json({
      success: true,
      message: 'Post updated successfully',
      data: {
        user_id: userId, // User ID from authenticated token
        post_id: post.id,
        author_id: post.author instanceof Object ? (post.author as any)._id?.toString() || post.author.toString() : post.author.toString(),
        likes_count: post.likesCount,
        comments_count: post.commentsCount,
        reshares_count: post.resharesCount
      }
    });
  });

  /**
   * Delete a post
   * DELETE /api/v1/posts/:id
   */
  deletePost = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    
    await this.communityService.deletePost(userId, id);
    
    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  });

  /**
   * Toggle like on a post
   * POST /api/v1/posts/:id/like
   */
  toggleLike = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    
    const result = await this.communityService.toggleLike(userId, id);
    
    res.json({
      success: true,
      data: {
        user_id: userId, // User ID from authenticated token
        new_like_count: result.likeCount,
        is_liked: result.isLiked
      }
    });
  });

  /**
   * Get comments for a post
   * GET /api/v1/posts/:id/comments
   */
  getComments = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { page, limit, user_id } = req.query;
    const userId = user_id as string | undefined;
    
    const result = await this.communityService.getComments(
      id,
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20,
      userId
    );
    
    res.json({
      success: true,
      data: result
    });
  });

  /**
   * Add a comment to a post
   * POST /api/v1/posts/:id/comments
   */
  addComment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    const { text } = req.body;
    
    // Collect all files from different fields
    const files: Express.Multer.File[] = [];
    if (req.files) {
      const fileFields = req.files as { [fieldname: string]: Express.Multer.File[] };
      Object.values(fileFields).forEach(fieldFiles => {
        if (Array.isArray(fieldFiles)) {
          files.push(...fieldFiles);
        } else {
          files.push(fieldFiles);
        }
      });
    }
    
    const comment = await this.communityService.addComment(
      userId,
      id,
      text,
      files.length > 0 ? files : undefined
    );
    
    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: {
        user_id: userId, // User ID from authenticated token
        comment_id: comment.id,
        author_id: comment.author instanceof Object ? (comment.author as any)._id?.toString() || comment.author.toString() : comment.author.toString(),
        likes_count: comment.likesCount
      }
    });
  });

  /**
   * Update a comment
   * PUT /api/v1/comments/:id
   */
  updateComment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    const { text } = req.body;
    
    // Collect all files from different fields
    const files: Express.Multer.File[] = [];
    if (req.files) {
      const fileFields = req.files as { [fieldname: string]: Express.Multer.File[] };
      Object.values(fileFields).forEach(fieldFiles => {
        if (Array.isArray(fieldFiles)) {
          files.push(...fieldFiles);
        } else {
          files.push(fieldFiles);
        }
      });
    }
    
    const comment = await this.communityService.updateComment(
      userId,
      id,
      text,
      files.length > 0 ? files : undefined
    );
    
    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: {
        user_id: userId, // User ID from authenticated token
        comment_id: comment.id,
        author_id: comment.author instanceof Object ? (comment.author as any)._id?.toString() || comment.author.toString() : comment.author.toString(),
        likes_count: comment.likesCount
      }
    });
  });

  /**
   * Delete a comment
   * DELETE /api/v1/comments/:id
   */
  deleteComment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    
    await this.communityService.deleteComment(userId, id);
    
    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  });

  /**
   * Toggle like on a comment
   * POST /api/v1/comments/:id/like
   */
  toggleCommentLike = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id } = req.params;
    
    const result = await this.communityService.toggleCommentLike(userId, id);
    
    res.json({
      success: true,
      data: {
        user_id: userId, // User ID from authenticated token
        new_like_count: result.likeCount,
        is_liked: result.isLiked
      }
    });
  });

  /**
   * Reshare a post
   * POST /api/v1/posts/:id/reshare
   * The :id parameter is the originalPostId (generated by backend from route)
   */
  resharePost = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id;
    if (!userId) {
      throw new Error('user_id is required in request body');
    }
    const { id: originalPostId } = req.params; // Original post ID from route parameter
    const { reshareText, text } = req.body;
    
    // Collect all files from different fields
    const files: Express.Multer.File[] = [];
    if (req.files) {
      const fileFields = req.files as { [fieldname: string]: Express.Multer.File[] };
      Object.values(fileFields).forEach(fieldFiles => {
        if (Array.isArray(fieldFiles)) {
          files.push(...fieldFiles);
        } else {
          files.push(fieldFiles);
        }
      });
    }
    
    const post = await this.communityService.resharePost(
      userId,
      originalPostId, // Original post ID from route parameter (backend-generated)
      reshareText,
      text,
      files.length > 0 ? files : undefined
    );
    
    res.status(201).json({
      success: true,
      message: 'Post reshared successfully',
      data: {
        user_id: userId,
        post_id: post.id,
        author_id: post.author instanceof Object ? (post.author as any)._id?.toString() || post.author.toString() : post.author.toString(),
        original_post_id: originalPostId, // Generated from route parameter by backend
        likes_count: post.likesCount,
        comments_count: post.commentsCount,
        reshares_count: post.resharesCount
      }
    });
  });

  /**
   * Get all posts by user ID
   * GET /api/v1/posts/user/:user_id
   */
  getPostsByUserId = asyncHandler(async (req: Request, res: Response) => {
    const { user_id } = req.params;
    const { page, limit, current_user_id } = req.query;
    
    const result = await this.communityService.getPostsByUserId(
      user_id,
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20,
      current_user_id as string | undefined
    );
    
    res.json({
      success: true,
      data: result
    });
  });

  /**
   * Delete a post by admin
   * DELETE /api/v1/posts/:id/admin
   */
  deletePostByAdmin = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    await this.communityService.deletePostByAdmin(id);
    
    res.json({
      success: true,
      message: 'Post deleted successfully by admin'
    });
  });

  /**
   * Get attachment/file by path
   * GET /api/v1/attachments/:path
   */
  getAttachment = asyncHandler(async (req: Request, res: Response) => {
    const { path: filePath } = req.params;
    
    // Security: Prevent path traversal attacks
    if (filePath.includes('..') || filePath.includes('/') || filePath.includes('\\')) {
      throw new Error('Invalid file path');
    }

    const uploadsDir = path.join(process.cwd(), 'uploads', 'community');
    const fullPath = path.join(uploadsDir, filePath);

    // Ensure file is within uploads directory
    const normalizedFullPath = path.normalize(fullPath);
    const normalizedUploadsDir = path.normalize(uploadsDir);
    if (!normalizedFullPath.startsWith(normalizedUploadsDir)) {
      throw new Error('Invalid file path');
    }

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      throw new Error('File not found');
    }

    // Get file stats
    const stats = fs.statSync(fullPath);
    if (!stats.isFile()) {
      throw new Error('Path is not a file');
    }

    // Determine content type
    const contentType = mime.lookup(fullPath) || 'application/octet-stream';

    // Set headers (CORS headers are set by CORS middleware)
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stats.size.toString());
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(fullPath)}"`);

    // Stream the file
    const fileStream = fs.createReadStream(fullPath);
    fileStream.pipe(res);
  });
}
