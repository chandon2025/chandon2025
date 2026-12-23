import { Schema, model, models, type Model } from "mongoose";
import { ClaimStatus, ItemType } from "../../constants";
import type { IClaim } from "./claim.interface";

const imageAssetSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const claimSchema = new Schema<IClaim>(
  {
    itemType: {
      type: String,
      enum: Object.values(ItemType),
      required: true,
      index: true,
    },
    itemId: { type: Schema.Types.ObjectId, required: true, index: true },
    claimantId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    proofImages: { type: [imageAssetSchema], default: [] },
    additionalInformation: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: Object.values(ClaimStatus),
      default: ClaimStatus.PENDING,
      index: true,
    },
    reviewNote: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

// Prevent duplicate pending claims by same claimant on same item
claimSchema.index(
  { itemType: 1, itemId: 1, claimantId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: ClaimStatus.PENDING },
  }
);

export const ClaimModel: Model<IClaim> =
  (models.Claim as Model<IClaim> | undefined) || model<IClaim>("Claim", claimSchema);
