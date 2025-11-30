import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Post Model
 * MongoDB schema for community posts (similar to LinkedIn)
 */

export interface IPostFile {
  url: string;
  type: 'photo' | 'video' | 'audio' | 'document' | 'pdf' | 'text';
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface IPost extends Document {
  author: mongoose.Types.ObjectId;
  text?: string; // Optional text content
  files: IPostFile[]; // Array of uploaded files
  originalPost?: mongoose.Types.ObjectId; // If this is a reshare, reference to original post
  reshareText?: string; // User's opinion/comment when resharing
  likes: mongoose.Types.ObjectId[]; // Array of user IDs who liked
  commentsCount: number;
  resharesCount: number;
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const postFileSchema = new Schema<IPostFile>({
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

const postSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
      index: true
    },
    text: {
      type: String,
      trim: true,
      maxlength: [5000, 'Post text cannot exceed 5000 characters']
    },
    files: {
      type: [postFileSchema],
      default: []
    },
    originalPost: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
      index: true
    },
    reshareText: {
      type: String,
      trim: true,
      maxlength: [2000, 'Reshare text cannot exceed 2000 characters']
    },
    likes: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    commentsCount: {
      type: Number,
      default: 0,
      min: 0
    },
    resharesCount: {
      type: Number,
      default: 0,
      min: 0
    },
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
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ originalPost: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ likesCount: -1, createdAt: -1 }); // For trending posts

// Text index for search
postSchema.index({ text: 'text', reshareText: 'text' });

// Virtual for checking if post is a reshare
postSchema.virtual('isReshare').get(function() {
  return !!this.originalPost;
});

// Create and export the model
export const PostModel: Model<IPost> = mongoose.model<IPost>('Post', postSchema);

