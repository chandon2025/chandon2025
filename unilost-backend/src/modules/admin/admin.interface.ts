import type { Document, Types } from "mongoose";

export interface IActivityLog extends Document {
  _id: Types.ObjectId;
  actorId: Types.ObjectId;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  createdAt: Date;
}
