import type { Document, Types } from "mongoose";
import type { ItemStatus } from "../../constants";
import type { ContactInformation, ImageAsset } from "../../types";

export interface ILostItem extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  images: ImageAsset[];
  location: string;
  lostDate: Date;
  userId: Types.ObjectId;
  contactInformation: ContactInformation;
  status: ItemStatus;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}
