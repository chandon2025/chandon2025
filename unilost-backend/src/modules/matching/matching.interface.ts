import type { Document, Types } from "mongoose";
import type { MatchStatus } from "../../constants";

export interface IMatchBreakdown {
  categoryScore: number;
  titleScore: number;
  descriptionScore: number;
  locationScore: number;
  dateScore: number;
}

export interface IMatchWeights {
  category: number;
  title: number;
  description: number;
  location: number;
  date: number;
}

export interface IMatch extends Document {
  _id: Types.ObjectId;
  lostItemId: Types.ObjectId;
  foundItemId: Types.ObjectId;
  lostOwnerId: Types.ObjectId;
  finderId: Types.ObjectId;
  score: number;
  breakdown: IMatchBreakdown;
  weights: IMatchWeights;
  reasons: string[];
  status: MatchStatus;
  createdAt: Date;
  updatedAt: Date;
}
