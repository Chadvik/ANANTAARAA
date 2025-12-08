import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { asyncHandler } from '../middlewares/errorHandler';

/**
 * User Controller
 * Handles HTTP requests/responses for user-related endpoints
 * Business logic is delegated to UserService
 */

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * Get current authenticated user
   * GET /api/v1/users/me
   */
  getCurrentUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;

    const user = await this.userService.getUserById(userId);

    res.status(200).json({
      success: true,
      data: { user }
    });
  });

  /**
   * Update current user profile
   * PUT /api/v1/users/me
   */
  updateCurrentUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const { name, username } = req.body;

    const user = await this.userService.updateUser(userId, { name, username });

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: { user }
    });
  });

  /**
   * Get all users
   * GET /api/v1/users
   */
  getAllUsers = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { page, limit, search } = req.query;

    const result = await this.userService.getAllUsers(
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20,
      search as string | undefined
    );

    res.status(200).json({
      success: true,
      data: result
    });
  });

  /**
   * Get user by ID
   * GET /api/v1/users/:id
   */
  getUserById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const user = await this.userService.getUserById(id);

    res.status(200).json({
      success: true,
      data: { user }
    });
  });

  /**
   * Delete user
   * DELETE /api/v1/users/:id
   */
  deleteUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    await this.userService.deleteUser(id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  });
}

