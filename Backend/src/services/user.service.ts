import { UserModel } from '../models/user.model';
import { CustomError } from '../middlewares/errorHandler';
import mongoose from 'mongoose';

/**
 * User Service
 * Contains all business logic for user management
 * This is the "brain" - reusable by both Web and Mobile controllers
 */

export class UserService {
  /**
   * Get user by ID
   * This logic is shared - works for both Web and Mobile
   */
  async getUserById(userId: string): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    return user.toObject();
  }

  /**
   * Update user
   * This logic is shared - works for both Web and Mobile
   */
  async updateUser(userId: string, updateData: any): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    // Remove sensitive fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData.email; // Email updates might need separate verification
    delete updateData.phone; // Phone updates might need separate verification

    // If username is being updated, check if it's available
    if (updateData.username) {
      updateData.username = updateData.username.toLowerCase();
      const existingUser = await UserModel.findOne({ 
        username: updateData.username,
        _id: { $ne: userId }
      });
      if (existingUser) {
        throw new CustomError('Username already taken', 400);
      }
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new CustomError('User not found', 404);
    }

    return user.toObject();
  }
}

