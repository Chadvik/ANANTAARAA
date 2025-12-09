import { PostModel, IPost, IPostFile } from '../models/post.model';
import { CommentModel, IComment, ICommentFile } from '../models/comment.model';
import { UserModel } from '../models/user.model';
import { CustomError } from '../middlewares/errorHandler';
import { getFileType, getFileUrl } from '../middlewares/upload';
import mongoose from 'mongoose';

/**
 * Community Service
 * Handles all community-related business logic (posts, comments, likes, reshares)
 */

export class CommunityService {
  /**
   * Get all posts with pagination
   */
  async getPosts(page: number = 1, limit: number = 20, userId?: string): Promise<{
    posts: any[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const postsRaw = await PostModel.find()
      .populate('author', 'name username profileImage')
      .populate('originalPost')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Transform posts: convert _id to id and add post_id field
    const posts = await Promise.all(postsRaw.map(async (post: any) => {
      const { _id, __v, ...rest } = post;
      const postId = _id.toString();
      
      // Populate original post author if it's a reshare
      if (rest.originalPost && typeof rest.originalPost === 'object' && rest.originalPost._id) {
        const originalPost = await PostModel.findById(rest.originalPost._id)
          .populate('author', 'name username profileImage')
          .lean();
        if (originalPost) {
          const { _id: origId, __v: origV, ...origRest } = originalPost as any;
          rest.originalPost = {
            ...origRest,
            id: origId.toString(),
            post_id: origId.toString()
          };
        }
      }
      
      // Check if current user liked this post
      if (userId) {
        rest.isLiked = rest.likes?.some((like: any) => 
          like.toString() === userId || (typeof like === 'object' && like._id?.toString() === userId)
        ) || false;
      } else {
        rest.isLiked = false;
      }
      
      return {
        ...rest,
        id: postId,
        post_id: postId // Add post_id field for consistency
      };
    }));

    const total = await PostModel.countDocuments();
    const totalPages = Math.ceil(total / limit);

    return {
      posts,
      total,
      page,
      totalPages
    };
  }

  /**
   * Get all posts by user ID with pagination
   */
  async getPostsByUserId(
    authorUserId: string,
    page: number = 1,
    limit: number = 20,
    currentUserId?: string
  ): Promise<{
    posts: any[];
    total: number;
    page: number;
    totalPages: number;
    author: any;
  }> {
    // Validate author user exists
    const author = await UserModel.findById(authorUserId);
    if (!author) {
      throw new CustomError('User not found', 404);
    }

    const skip = (page - 1) * limit;
    const authorObjectId = new mongoose.Types.ObjectId(authorUserId);

    const postsRaw = await PostModel.find({ author: authorObjectId })
      .populate('author', 'name username profileImage')
      .populate('originalPost')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Transform posts: convert _id to id and add post_id field
    const posts = await Promise.all(postsRaw.map(async (post: any) => {
      const { _id, __v, ...rest } = post;
      const postId = _id.toString();
      
      // Populate original post author if it's a reshare
      if (rest.originalPost && typeof rest.originalPost === 'object' && rest.originalPost._id) {
        const originalPost = await PostModel.findById(rest.originalPost._id)
          .populate('author', 'name username profileImage')
          .lean();
        if (originalPost) {
          const { _id: origId, __v: origV, ...origRest } = originalPost as any;
          rest.originalPost = {
            ...origRest,
            id: origId.toString(),
            post_id: origId.toString()
          };
        }
      }
      
      // Check if current user liked this post
      if (currentUserId) {
        rest.isLiked = rest.likes?.some((like: any) => 
          like.toString() === currentUserId || (typeof like === 'object' && like._id?.toString() === currentUserId)
        ) || false;
      } else {
        rest.isLiked = false;
      }
      
      return {
        ...rest,
        id: postId,
        post_id: postId // Add post_id field for consistency
      };
    }));

    const total = await PostModel.countDocuments({ author: authorObjectId });
    const totalPages = Math.ceil(total / limit);

    return {
      posts,
      total,
      page,
      totalPages,
      author: {
        id: author._id.toString(),
        name: author.name,
        username: author.username,
        profileImage: author.profileImage
      }
    };
  }

  /**
   * Get a single post by ID
   */
  async getPostById(postId: string, userId?: string): Promise<any> {
    const postRaw = await PostModel.findById(postId)
      .populate('author', 'name username profileImage')
      .populate('originalPost')
      .lean();

    if (!postRaw) {
      throw new CustomError('Post not found', 404);
    }

    const { _id, __v, ...rest } = postRaw as any;
    const postIdStr = _id.toString();

    // Populate original post author if it's a reshare
    if (rest.originalPost && typeof rest.originalPost === 'object' && rest.originalPost._id) {
      const originalPost = await PostModel.findById(rest.originalPost._id)
        .populate('author', 'name username profileImage')
        .lean();
      if (originalPost) {
        const { _id: origId, __v: origV, ...origRest } = originalPost as any;
        rest.originalPost = {
          ...origRest,
          id: origId.toString(),
          post_id: origId.toString()
        };
      }
    }

    // Check if current user liked this post
    if (userId) {
      rest.isLiked = rest.likes?.some((like: any) => 
        like.toString() === userId || (typeof like === 'object' && like._id?.toString() === userId)
      ) || false;
    } else {
      rest.isLiked = false;
    }

    return {
      ...rest,
      id: postIdStr,
      post_id: postIdStr // Add post_id field for consistency
    };
  }

  /**
   * Create a new post
   */
  async createPost(
    userId: string,
    text?: string,
    files?: Express.Multer.File[]
  ): Promise<IPost> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Validation: At least text or files must be provided
    const hasText = text && text.trim().length > 0;
    const hasFiles = files && files.length > 0;

    if (!hasText && !hasFiles) {
      throw new CustomError('Either text content or at least one file (photo, video, audio, document, pdf) is required', 400);
    }

    // Process files
    const postFiles: IPostFile[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        postFiles.push({
          url: getFileUrl(file.filename),
          type: getFileType(file.mimetype),
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size
        });
      }
    }

    // Convert userId to ObjectId
    const authorObjectId = new mongoose.Types.ObjectId(userId);

    // Create post (regular post, not a reshare)
    const post = await PostModel.create({
      author: authorObjectId,
      text: text?.trim() || undefined,
      files: postFiles,
      likes: [],
      commentsCount: 0,
      resharesCount: 0,
      likesCount: 0
    });

    return post.populate('author', 'name username profileImage');
  }

  /**
   * Update a post
   */
  async updatePost(
    userId: string,
    postId: string,
    text?: string,
    files?: Express.Multer.File[]
  ): Promise<IPost> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    // Check if user is the author
    const authorId = post.author instanceof mongoose.Types.ObjectId 
      ? post.author.toString() 
      : (post.author as any)._id?.toString() || post.author.toString();
    
    if (authorId !== userId) {
      throw new CustomError('You can only edit your own posts', 403);
    }

    // Validation: At least text or files must be provided
    const hasText = text && text.trim().length > 0;
    const hasFiles = files && files.length > 0;
    const hasExistingFiles = post.files && post.files.length > 0;

    if (!hasText && !hasFiles && !hasExistingFiles) {
      throw new CustomError('Either text content or at least one file is required', 400);
    }

    // Process new files
    if (files && files.length > 0) {
      const newFiles: IPostFile[] = files.map(file => ({
        url: getFileUrl(file.filename),
        type: getFileType(file.mimetype),
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size
      }));
      
      // Append new files to existing ones
      post.files = [...post.files, ...newFiles];
    }

    // Update text if provided
    if (text !== undefined) {
      post.text = text.trim() || undefined;
    }

    await post.save();
    return post.populate('author', 'name username profileImage');
  }

  /**
   * Delete a post
   */
  async deletePost(userId: string, postId: string): Promise<void> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    // Check if user is the author
    const authorId = post.author instanceof mongoose.Types.ObjectId 
      ? post.author.toString() 
      : (post.author as any)._id?.toString() || post.author.toString();
    
    if (authorId !== userId) {
      throw new CustomError('You can only delete your own posts', 403);
    }

    // If this was a reshare, decrement resharesCount on original post
    if (post.originalPost) {
      await PostModel.findByIdAndUpdate(post.originalPost, {
        $inc: { resharesCount: -1 }
      });
    }

    // Delete all comments on this post
    await CommentModel.deleteMany({ post: postId });

    // Delete the post
    await PostModel.findByIdAndDelete(postId);
  }

  /**
   * Toggle like on a post
   */
  async toggleLike(userId: string, postId: string): Promise<{ likeCount: number; isLiked: boolean }> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const isLiked = post.likes.some(like => {
      const likeId = like instanceof mongoose.Types.ObjectId 
        ? like.toString() 
        : (like as any)._id?.toString() || like.toString();
      return likeId === userId;
    });

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter(like => {
        const likeId = like instanceof mongoose.Types.ObjectId 
          ? like.toString() 
          : (like as any)._id?.toString() || like.toString();
        return likeId !== userId;
      });
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      // Like
      post.likes.push(userObjectId);
      post.likesCount = post.likesCount + 1;
    }

    await post.save();

    return {
      likeCount: post.likesCount,
      isLiked: !isLiked
    };
  }

  /**
   * Get comments for a post
   */
  async getComments(postId: string, page: number = 1, limit: number = 20, userId?: string): Promise<{
    comments: any[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    const skip = (page - 1) * limit;

    const comments = await CommentModel.find({ post: postId })
      .populate('author', 'name username profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Check if current user liked each comment
    for (const comment of comments) {
      if (userId) {
        comment.isLiked = comment.likes?.some((like: any) => 
          like.toString() === userId || (typeof like === 'object' && like._id?.toString() === userId)
        ) || false;
      } else {
        comment.isLiked = false;
      }
    }

    const total = await CommentModel.countDocuments({ post: postId });
    const totalPages = Math.ceil(total / limit);

    return {
      comments,
      total,
      page,
      totalPages
    };
  }

  /**
   * Add a comment to a post
   */
  async addComment(
    userId: string,
    postId: string,
    text?: string,
    files?: Express.Multer.File[]
  ): Promise<IComment> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    // Validation: At least text or files must be provided
    const hasText = text && text.trim().length > 0;
    const hasFiles = files && files.length > 0;

    if (!hasText && !hasFiles) {
      throw new CustomError('Either text content or at least one file is required', 400);
    }

    // Process files
    const commentFiles: ICommentFile[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        commentFiles.push({
          url: getFileUrl(file.filename),
          type: getFileType(file.mimetype),
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size
        });
      }
    }

    // Convert userId to ObjectId
    const authorObjectId = new mongoose.Types.ObjectId(userId);
    const postObjectId = new mongoose.Types.ObjectId(postId);

    // Create comment
    const comment = await CommentModel.create({
      post: postObjectId,
      author: authorObjectId,
      text: text?.trim() || undefined,
      files: commentFiles,
      likes: [],
      likesCount: 0
    });

    // Increment comments count on post
    await PostModel.findByIdAndUpdate(postId, {
      $inc: { commentsCount: 1 }
    });

    return comment.populate('author', 'name username profileImage');
  }

  /**
   * Update a comment
   */
  async updateComment(
    userId: string,
    commentId: string,
    text?: string,
    files?: Express.Multer.File[]
  ): Promise<IComment> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      throw new CustomError('Comment not found', 404);
    }

    // Check if user is the author
    const authorId = comment.author instanceof mongoose.Types.ObjectId 
      ? comment.author.toString() 
      : (comment.author as any)._id?.toString() || comment.author.toString();
    
    if (authorId !== userId) {
      throw new CustomError('You can only edit your own comments', 403);
    }

    // Validation: At least text or files must be provided
    const hasText = text && text.trim().length > 0;
    const hasFiles = files && files.length > 0;
    const hasExistingFiles = comment.files && comment.files.length > 0;

    if (!hasText && !hasFiles && !hasExistingFiles) {
      throw new CustomError('Either text content or at least one file is required', 400);
    }

    // Process new files
    if (files && files.length > 0) {
      const newFiles: ICommentFile[] = files.map(file => ({
        url: getFileUrl(file.filename),
        type: getFileType(file.mimetype),
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size
      }));
      
      // Append new files to existing ones
      comment.files = [...comment.files, ...newFiles];
    }

    // Update text if provided
    if (text !== undefined) {
      comment.text = text.trim() || undefined;
    }

    await comment.save();
    return comment.populate('author', 'name username profileImage');
  }

  /**
   * Delete a comment
   */
  async deleteComment(userId: string, commentId: string): Promise<void> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      throw new CustomError('Comment not found', 404);
    }

    // Check if user is the author
    const authorId = comment.author instanceof mongoose.Types.ObjectId 
      ? comment.author.toString() 
      : (comment.author as any)._id?.toString() || comment.author.toString();
    
    if (authorId !== userId) {
      throw new CustomError('You can only delete your own comments', 403);
    }

    // Decrement comments count on post
    await PostModel.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -1 }
    });

    // Delete the comment
    await CommentModel.findByIdAndDelete(commentId);
  }

  /**
   * Toggle like on a comment
   */
  async toggleCommentLike(userId: string, commentId: string): Promise<{ likeCount: number; isLiked: boolean }> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      throw new CustomError('Comment not found', 404);
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const isLiked = comment.likes.some(like => {
      const likeId = like instanceof mongoose.Types.ObjectId 
        ? like.toString() 
        : (like as any)._id?.toString() || like.toString();
      return likeId === userId;
    });

    if (isLiked) {
      // Unlike
      comment.likes = comment.likes.filter(like => {
        const likeId = like instanceof mongoose.Types.ObjectId 
          ? like.toString() 
          : (like as any)._id?.toString() || like.toString();
        return likeId !== userId;
      });
      comment.likesCount = Math.max(0, comment.likesCount - 1);
    } else {
      // Like
      comment.likes.push(userObjectId);
      comment.likesCount = comment.likesCount + 1;
    }

    await comment.save();

    return {
      likeCount: comment.likesCount,
      isLiked: !isLiked
    };
  }

  /**
   * Reshare a post (create a new post that references the original)
   */
  async resharePost(
    userId: string,
    originalPostId: string,
    reshareText?: string,
    text?: string,
    files?: Express.Multer.File[]
  ): Promise<IPost> {
    // Validate user exists
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Check if original post exists
    const originalPost = await PostModel.findById(originalPostId);
    if (!originalPost) {
      throw new CustomError('Original post not found', 404);
    }

    // Validation: At least text, reshareText, or files must be provided
    const hasText = text && text.trim().length > 0;
    const hasReshareText = reshareText && reshareText.trim().length > 0;
    const hasFiles = files && files.length > 0;

    if (!hasText && !hasReshareText && !hasFiles) {
      throw new CustomError('Either text content, reshare text, or at least one file is required', 400);
    }

    // Process files
    const postFiles: IPostFile[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        postFiles.push({
          url: getFileUrl(file.filename),
          type: getFileType(file.mimetype),
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size
        });
      }
    }

    // Convert userId to ObjectId
    const authorObjectId = new mongoose.Types.ObjectId(userId);
    const originalPostObjectId = new mongoose.Types.ObjectId(originalPostId);

    // Create reshare post
    const resharePost = await PostModel.create({
      author: authorObjectId,
      text: text?.trim() || undefined,
      files: postFiles,
      originalPost: originalPostObjectId,
      reshareText: reshareText?.trim() || undefined,
      likes: [],
      commentsCount: 0,
      resharesCount: 0,
      likesCount: 0
    });

    // Increment resharesCount on original post
    await PostModel.findByIdAndUpdate(originalPostId, {
      $inc: { resharesCount: 1 }
    });

    return resharePost.populate('author', 'name username profileImage');
  }

  /**
   * Delete a post by admin (bypasses author check)
   */
  async deletePostByAdmin(postId: string): Promise<void> {
    const post = await PostModel.findById(postId);
    if (!post) {
      throw new CustomError('Post not found', 404);
    }

    // If this was a reshare, decrement resharesCount on original post
    if (post.originalPost) {
      await PostModel.findByIdAndUpdate(post.originalPost, {
        $inc: { resharesCount: -1 }
      });
    }

    // Delete all comments on this post
    await CommentModel.deleteMany({ post: postId });

    // Delete the post
    await PostModel.findByIdAndDelete(postId);
  }
}
