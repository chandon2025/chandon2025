import type { Document, Types } from "mongoose";
import type { ItemStatus } from "../../constants";
import type { ContactInformation, ImageAsset } from "../../types";

export interface IFoundItem extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  images: ImageAsset[];
  foundLocation: string;
  foundDate: Date;
  finderId: Types.ObjectId;
  status: ItemStatus;
  contactInformation: ContactInformation;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}
