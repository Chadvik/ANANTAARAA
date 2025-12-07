import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * User Model
 * MongoDB schema definition for User using Mongoose
 */

export interface IUser extends Document {
  name: string;
  username: string;
  email?: string;
  phone?: string;
  profileImage?: string;
  fcmTokens?: string[]; // Array of FCM tokens for push notifications
  latitude?: number; // User's current location latitude
  longitude?: number; // User's current location longitude
  locationUpdatedAt?: Date; // Timestamp when location was last updated
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username cannot exceed 20 characters'],
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      sparse: true, // Allows multiple null values but enforces uniqueness for non-null
      index: true
    },
    phone: {
      type: String,
      trim: true,
      sparse: true, // Allows multiple null values but enforces uniqueness for non-null
      index: true
    },
    profileImage: {
      type: String,
      default: null
    },
    fcmTokens: {
      type: [String],
      default: [],
      select: false // Don't include in default queries for security
    },
    latitude: {
      type: Number,
      default: null,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      default: null,
      min: -180,
      max: 180
    },
    locationUpdatedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Compound index to ensure at least one contact method (email or phone)
userSchema.index({ email: 1, phone: 1 });

// Create and export the model
export const UserModel: Model<IUser> = mongoose.model<IUser>('User', userSchema);
