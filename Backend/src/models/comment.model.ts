import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Comment Model
 * MongoDB schema for post comments (supports files like posts)
 */

export interface ICommentFile {
  url: string;
  type: 'photo' | 'video' | 'audio' | 'document' | 'pdf' | 'text';
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface IComment extends Document {
  post: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  text?: string; // Optional text content
  files: ICommentFile[]; // Array of uploaded files
  likes: mongoose.Types.ObjectId[]; // Array of user IDs who liked
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const commentFileSchema = new Schema<ICommentFile>({
  url: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['photo', 'video', 'audio', 'document', 'pdf', 'text'],
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  }
}, { _id: false });

const commentSchema = new Schema<IComment>(
  {
    post: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post is required'],
      index: true
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
      index: true
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Comment text cannot exceed 2000 characters']
    },
    files: {
      type: [commentFileSchema],
      default: []
    },
    likes: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    likesCount: {
      type: Number,
      default: 0,
      min: 0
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

// Indexes for better query performance
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1, createdAt: -1 });

// Create and export the model
export const CommentModel: Model<IComment> = mongoose.model<IComment>('Comment', commentSchema);

