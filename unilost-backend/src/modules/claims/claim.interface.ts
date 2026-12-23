import type { Document, Types } from "mongoose";
import type { ClaimStatus, ItemType } from "../../constants";
import type { ImageAsset } from "../../types";

export interface IClaim extends Document {
  _id: Types.ObjectId;
  itemType: ItemType;
  itemId: Types.ObjectId;
  claimantId: Types.ObjectId;
  ownerId: Types.ObjectId;
  description: string;
  proofImages: ImageAsset[];
  additionalInformation?: string;
  status: ClaimStatus;
  reviewNote?: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
