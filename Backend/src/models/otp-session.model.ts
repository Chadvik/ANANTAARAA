import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * OTP Session Model
 * Stores temporary OTP verification sessions
 */

export interface IOtpSession extends Document {
  sessionId: string;
  contactValue: string; // Phone or Email
  otpCode: string;
  expiresAt: Date;
  verified: boolean;
  userId?: mongoose.Types.ObjectId; // Reference to User if existing user
  createdAt: Date;
}

const otpSessionSchema = new Schema<IOtpSession>(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    contactValue: {
      type: String,
      required: [true, 'Contact value is required'],
      index: true
    },
    otpCode: {
      type: String,
      required: [true, 'OTP code is required'],
      length: [6, 'OTP code must be 6 digits']
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 } // Auto-delete expired sessions
    },
    verified: {
      type: Boolean,
      default: false
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Index for faster lookups
otpSessionSchema.index({ sessionId: 1, verified: 1 });

// Create and export the model
export const OtpSessionModel: Model<IOtpSession> = mongoose.model<IOtpSession>(
  'OtpSession',
  otpSessionSchema
);
