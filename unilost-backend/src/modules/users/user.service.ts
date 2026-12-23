import { UserModel } from "./user.model";
import { ApiError } from "../../utils/ApiError";
import { isValidObjectId } from "../../utils/sanitize";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../../services/cloudinaryService";

export async function getUserProfile(userId: string) {
  if (!isValidObjectId(userId)) {
    throw ApiError.badRequest("Invalid user ID");
  }
  const user = await UserModel.findById(userId);
  if (!user) throw ApiError.notFound("User not found");
  return user;
}

export async function updateUserProfile(
  userId: string,
  payload: Partial<{
    fullName: string;
    university: string;
    department: string;
    semester: string;
    phoneNumber: string;
  }>
) {
  const user = await UserModel.findByIdAndUpdate(
    userId,
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound("User not found");
  return user;
}

export async function updateUserAvatar(
  userId: string,
  file: Express.Multer.File
) {
  const user = await UserModel.findById(userId);
  if (!user) throw ApiError.notFound("User not found");

  const uploaded = await uploadBufferToCloudinary(file, "avatars");
  const previousPublicId = user.avatar?.publicId;

  user.avatar = uploaded;
  await user.save();

  if (previousPublicId) {
    await deleteFromCloudinary(previousPublicId).catch(() => undefined);
  }

  return user;
}

export async function getPublicUserSummary(userId: string) {
  if (!isValidObjectId(userId)) {
    throw ApiError.badRequest("Invalid user ID");
  }
  const user = await UserModel.findById(userId).select(
    "fullName university department semester avatar isEmailVerified createdAt"
  );
  if (!user) throw ApiError.notFound("User not found");
  return user;
}
