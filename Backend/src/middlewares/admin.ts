import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/user.model';
import { CustomError } from './errorHandler';

/**
 * Admin Middleware
 * Checks if the authenticated user has admin privileges
 * For now, checks for isAdmin field or role === 'admin' in user document
 * Can be extended to check JWT token claims or other admin verification methods
 */

export const requireAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get user ID from authenticated request
    const userId = req.user?.id;
    
    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    // Fetch user from database to check admin status
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Check if user is admin
    // Support both isAdmin boolean field and role === 'admin'
    const userObj = user.toObject() as any;
    const isAdmin = userObj.isAdmin === true || userObj.role === 'admin';

    if (!isAdmin) {
      throw new CustomError('Admin access required', 403);
    }

    // Attach admin info to request
    (req as any).isAdmin = true;
    next();
  } catch (error) {
    next(error);
  }
};

