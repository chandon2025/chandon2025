import { Schema, model, models, type Model } from "mongoose";
import type { ICategory } from "./category.interface";

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 300 },
    icon: { type: String, trim: true, maxlength: 60 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const CategoryModel: Model<ICategory> =
  (models.Category as Model<ICategory> | undefined) ||
  model<ICategory>("Category", categorySchema);
