import type { Document, Types } from "mongoose";
import type { NotificationType } from "../../constants";

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipientId: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  relatedItemType?: "lost" | "found" | "claim" | "match";
  relatedItemId?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
