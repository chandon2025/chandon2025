import type { Document, Types } from "mongoose";
import type { UserRole } from "../../constants";
import type { ImageAsset } from "../../types";

export interface IRefreshTokenRecord {
  tokenHash: string;
  jti: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  studentId: string;
  university: string;
  department: string;
  semester: string;
  phoneNumber: string;
  password: string;
  role: UserRole;
  avatar?: ImageAsset;
  isEmailVerified: boolean;
  emailVerificationTokenHash?: string;
  emailVerificationExpires?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;
  isSuspended: boolean;
  suspendedReason?: string;
  refreshTokens: IRefreshTokenRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export type PublicUser = Omit<
  IUser,
  | "password"
  | "refreshTokens"
  | "emailVerificationTokenHash"
  | "emailVerificationExpires"
  | "passwordResetTokenHash"
  | "passwordResetExpires"
>;
