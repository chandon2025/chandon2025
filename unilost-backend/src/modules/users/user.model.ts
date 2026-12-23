import { Schema, model, models, type Model } from "mongoose";
import { UserRole } from "../../constants";
import type { IUser } from "./user.interface";

const refreshTokenSchema = new Schema(
  {
    tokenHash: { type: String, required: true },
    jti: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const imageAssetSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    studentId: { type: String, required: true, unique: true, trim: true, index: true },
    university: { type: String, required: true, trim: true, maxlength: 160 },
    department: { type: String, required: true, trim: true, maxlength: 120 },
    semester: { type: String, required: true, trim: true, maxlength: 60 },
    phoneNumber: { type: String, required: true, trim: true, maxlength: 30 },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT,
      index: true,
    },
    avatar: { type: imageAssetSchema, default: undefined },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    isSuspended: { type: Boolean, default: false, index: true },
    suspendedReason: { type: String, trim: true },
    refreshTokens: { type: [refreshTokenSchema], default: [], select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        delete obj.password;
        delete obj.refreshTokens;
        delete obj.emailVerificationTokenHash;
        delete obj.emailVerificationExpires;
        delete obj.passwordResetTokenHash;
        delete obj.passwordResetExpires;
        delete obj.__v;
        return obj;
      },
    },
  }
);

userSchema.index({ fullName: "text", email: "text", studentId: "text" });

export const UserModel: Model<IUser> =
  (models.User as Model<IUser> | undefined) || model<IUser>("User", userSchema);
