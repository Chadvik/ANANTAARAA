import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Yantra Model
 * MongoDB schema for astronomical instruments
 */

export interface IYantra extends Document {
  name: string;
  subtitle: string;
  imgUrl: string;
  tags: string[];
  fullDescription: string;
  imageGallery: string[];
  details: {
    theory: string;
    formula?: string;
    dimensions?: string;
    materials?: string;
    accuracy?: string;
  };
  mode: 'heritage' | 'scientist' | 'both';
  createdAt: Date;
  updatedAt: Date;
}

const yantraSchema = new Schema<IYantra>(
  {
    name: {
      type: String,
      required: [true, 'Yantra name is required'],
      trim: true,
      index: true
    },
    subtitle: {
      type: String,
      trim: true
    },
    imgUrl: {
      type: String,
      required: [true, 'Image URL is required']
    },
    tags: {
      type: [String],
      default: [],
      index: true
    },
    fullDescription: {
      type: String,
      required: [true, 'Full description is required']
    },
    imageGallery: {
      type: [String],
      default: []
    },
    details: {
      theory: {
        type: String,
        required: true
      },
      formula: String,
      dimensions: String,
      materials: String,
      accuracy: String
    },
    mode: {
      type: String,
      enum: ['heritage', 'scientist', 'both'],
      default: 'both',
      index: true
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

// Text index for search functionality
yantraSchema.index({ name: 'text', subtitle: 'text', tags: 'text' });

// Create and export the model
export const YantraModel: Model<IYantra> = mongoose.model<IYantra>('Yantra', yantraSchema);
