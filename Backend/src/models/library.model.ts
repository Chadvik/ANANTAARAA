import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILibraryItem extends Document {
  title: string;
  type: 'pdf' | 'article' | 'link'; // 'article' usually refers to external links too
  url: string;
  description?: string;
  category?: 'Scientific' | 'Heritage' | 'General';
  thumbnail?: string;
  createdAt: Date;
}

const libraryItemSchema = new Schema<ILibraryItem>(
  {
    title: { type: String, required: true, trim: true },
    type: { 
      type: String, 
      enum: ['pdf', 'article', 'link'], 
      required: true 
    },
    url: { type: String, required: true },
    description: { type: String },
    category: { 
      type: String, 
      enum: ['Scientific', 'Heritage', 'General'], 
      default: 'General' 
    },
    thumbnail: { type: String } // Optional cover image for the resource
  },
  { timestamps: true }
);

export const LibraryItemModel: Model<ILibraryItem> = mongoose.model<ILibraryItem>('LibraryItem', libraryItemSchema);