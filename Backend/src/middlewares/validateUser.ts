import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/user.model';
import { CustomError } from './errorHandler';

/**
 * Middleware to validate user_id from request body
 * Validates that the user_id exists in the database before allowing operations
 * Production-level validation: Prevents operations with invalid/deleted users
 */
export const validateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get user_id from request body
    const userId = req.body.user_id;

    if (!userId) {
      throw new CustomError('user_id is required in request body', 400);
    }

    // Validate user exists in database
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError(`User with ID ${userId} not found in database`, 404);
    }

    // Attach user info to request for use in controllers
    (req as any).validatedUser = {
      _id: user._id.toString(),
      id: user._id.toString(),
      name: user.name,
      username: user.username,
      email: user.email || '',
      phone: user.phone || '',
      profileImage: user.profileImage
    };

    next();
  } catch (error) {
    next(error);
  }
};

