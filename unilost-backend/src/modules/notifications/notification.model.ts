import { Schema, model, models, type Model } from "mongoose";
import { NotificationType } from "../../constants";
import type { INotification } from "./notification.interface";

const notificationSchema = new Schema<INotification>(
  {
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    relatedItemType: {
      type: String,
      enum: ["lost", "found", "claim", "match"],
    },
    relatedItemId: { type: String },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

export const NotificationModel: Model<INotification> =
  (models.Notification as Model<INotification> | undefined) ||
  model<INotification>("Notification", notificationSchema);
