import { Schema, model, models, type Model } from "mongoose";
import { ItemStatus } from "../../constants";
import type { ILostItem } from "./lostItem.interface";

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

const lostItemSchema = new Schema<ILostItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, trim: true, index: true },
    images: { type: [imageAssetSchema], default: [] },
    location: { type: String, required: true, trim: true, maxlength: 200, index: true },
    lostDate: { type: Date, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contactInformation: { type: contactInfoSchema, default: {} },
    status: {
      type: String,
      enum: Object.values(ItemStatus),
      default: ItemStatus.OPEN,
      index: true,
    },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

lostItemSchema.index({ title: "text", description: "text", location: "text", category: "text" });
lostItemSchema.index({ createdAt: -1, status: 1 });

export const LostItemModel: Model<ILostItem> =
  (models.LostItem as Model<ILostItem> | undefined) ||
  model<ILostItem>("LostItem", lostItemSchema);
