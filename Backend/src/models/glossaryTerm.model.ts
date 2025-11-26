import { Schema, model, Document } from "mongoose";

export interface GlossaryTermDocument extends Document {
  term: string;
  meaning: string;
  description?: string;
  formula?: string;
  objective?: string;
  pictureUrl?: string;
  videoUrl?: string;
  tags?: string[];
}

const GlossaryTermSchema = new Schema<GlossaryTermDocument>(
  {
    term: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    meaning: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    formula: {
      type: String,
      trim: true,
    },
    objective: {
      type: String,
      trim: true,
    },
    pictureUrl: {
      type: String,
      trim: true,
    },
    videoUrl: {
      type: String,
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

GlossaryTermSchema.index({
  term: "text",
  meaning: "text",
  description: "text",
});

export const GlossaryTerm = model<GlossaryTermDocument>(
  "GlossaryTerm",
  GlossaryTermSchema
);


