import { Schema, model, models, type Model } from "mongoose";
import type { IActivityLog } from "./admin.interface";

const activityLogSchema = new Schema<IActivityLog>(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    action: { type: String, required: true, trim: true, maxlength: 120, index: true },
    targetType: { type: String, trim: true, maxlength: 60 },
    targetId: { type: String, trim: true },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLogModel: Model<IActivityLog> =
  (models.ActivityLog as Model<IActivityLog> | undefined) ||
  model<IActivityLog>("ActivityLog", activityLogSchema);
