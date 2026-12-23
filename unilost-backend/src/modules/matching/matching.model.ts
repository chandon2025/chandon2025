import { Schema, model, models, type Model } from "mongoose";
import { MatchStatus } from "../../constants";
import type { IMatch } from "./matching.interface";

const matchSchema = new Schema<IMatch>(
  {
    lostItemId: {
      type: Schema.Types.ObjectId,
      ref: "LostItem",
      required: true,
      index: true,
    },
    foundItemId: {
      type: Schema.Types.ObjectId,
      ref: "FoundItem",
      required: true,
      index: true,
    },
    lostOwnerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    finderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    score: { type: Number, required: true, min: 0, max: 100, index: true },
    breakdown: {
      categoryScore: { type: Number, required: true },
      titleScore: { type: Number, required: true },
      descriptionScore: { type: Number, required: true },
      locationScore: { type: Number, required: true },
      dateScore: { type: Number, required: true },
    },
    weights: {
      category: { type: Number, required: true },
      title: { type: Number, required: true },
      description: { type: Number, required: true },
      location: { type: Number, required: true },
      date: { type: Number, required: true },
    },
    reasons: { type: [String], default: [] },
    status: {
      type: String,
      enum: Object.values(MatchStatus),
      default: MatchStatus.SUGGESTED,
      index: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate matches for the same lost/found item pair
matchSchema.index({ lostItemId: 1, foundItemId: 1 }, { unique: true });

export const MatchModel: Model<IMatch> =
  (models.Match as Model<IMatch> | undefined) || model<IMatch>("Match", matchSchema);
