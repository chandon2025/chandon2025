import { Schema, model, models, type Model } from "mongoose";
import { ItemStatus } from "../../constants";
import type { IFoundItem } from "./foundItem.interface";

const imageAssetSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const contactInfoSchema = new Schema(
  {
    name: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 30 },
    preferredMethod: {
      type: String,
      enum: ["email", "phone", "in_app"],
      default: "in_app",
    },
  },
  { _id: false }
);

const foundItemSchema = new Schema<IFoundItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, trim: true, index: true },
    images: { type: [imageAssetSchema], default: [] },
    foundLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      index: true,
    },
    foundDate: { type: Date, required: true, index: true },
    finderId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: Object.values(ItemStatus),
      default: ItemStatus.OPEN,
      index: true,
    },
    contactInformation: { type: contactInfoSchema, default: {} },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

foundItemSchema.index({
  title: "text",
  description: "text",
  foundLocation: "text",
  category: "text",
});
foundItemSchema.index({ createdAt: -1, status: 1 });

export const FoundItemModel: Model<IFoundItem> =
  (models.FoundItem as Model<IFoundItem> | undefined) ||
  model<IFoundItem>("FoundItem", foundItemSchema);
