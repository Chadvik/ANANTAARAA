import { UserModel } from '../models/user.model';
import { CustomError } from '../middlewares/errorHandler';
import mongoose from 'mongoose';
import { decrypt } from '../utils/encryption'; // Import decrypt

/**
 * User Service
 * Contains all business logic for user management
 */

export class UserService {

  /**
   * Get all users with pagination
   * Returns a paginated list of all users
   */
  async getAllUsers(page: number = 1, limit: number = 20, search?: string): Promise<{
    users: any[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        // Note: Searching by encrypted email is tricky without exact match on hash.
        // For regex search on encrypted fields, you'd typically need a separate plain-text search index
        // or just skip regex search on encrypted fields.
        // We'll keep name/username search.
      ];
    }

    const usersRaw = await UserModel.find(query)
      .select('-__v +phone +email') // Explicitly select hidden fields
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Transform _id to id AND Decrypt Data
    const users = usersRaw.map((user: any) => {
      const { _id, __v, phone, email, ...rest } = user;
      
      return {
        ...rest,
        id: _id.toString(),
        // Decrypt if value exists, otherwise undefined
        phone: phone ? decrypt(phone) : undefined,
        email: email ? decrypt(email) : undefined
      };
    });

    const total = await UserModel.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    return {
      users,
      total,
      page,
      totalPages
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    // Explicitly select hidden fields
    const user = await UserModel.findById(userId).select('+phone +email');
    
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Use the helper method or manual decryption
    const userData = user.toObject();
    
    return {
      ...userData,
      id: userData._id,
      phone: userData.phone ? decrypt(userData.phone) : undefined,
      email: userData.email ? decrypt(userData.email) : undefined
    };
  }

  /**
   * Update user
   */
  async updateUser(userId: string, updateData: any): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    delete updateData.password;
    // Handle sensitive updates carefully in a real app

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

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    await UserModel.findByIdAndDelete(userId);
  }
}
