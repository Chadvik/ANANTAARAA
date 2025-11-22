import { Request, Response } from 'express';
import { CommunityService } from '../services/community.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class CommunityController {
  private communityService: CommunityService;

  constructor() {
    this.communityService = new CommunityService();
  }

  getPosts = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query;
    const posts = await this.communityService.getPosts(
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20
    );
    res.json({ success: true, data: { posts } });
  });

  createPost = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { content, media_url } = req.body;
    const post = await this.communityService.createPost(userId, content, media_url);
    res.status(201).json({
      success: true,
      data: {
        post_id: post.id,
        likes: post.likes,
        comments_count: post.commentsCount
      }
    });
  });

  toggleLike = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;
    const result = await this.communityService.toggleLike(userId, id);
    res.json({
      success: true,
      data: {
        new_like_count: result.likeCount,
        is_liked: result.isLiked
      }
    });
  });

  getComments = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const comments = await this.communityService.getComments(id);
    res.json({ success: true, data: { comments } });
  });

  addComment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;
    const { content } = req.body;
    const comment = await this.communityService.addComment(userId, id, content);
    res.status(201).json({
      success: true,
      data: { comment_id: comment.id }
    });
  });
}

