import type { Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import * as userService from "./user.service";

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.getUserProfile(req.user!.id);
  return sendSuccess(res, { user }, "Current user profile retrieved");
});

export const updateMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.updateUserProfile(req.user!.id, req.body);
  return sendSuccess(res, { user }, "Profile updated successfully");
});

export const uploadAvatar = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    throw ApiError.badRequest("Please upload an image file");
  }
  const user = await userService.updateUserAvatar(req.user!.id, req.file);
  return sendSuccess(res, { user }, "Profile image uploaded successfully");
});

export const getPublicUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.getPublicUserSummary(String(req.params.id));
  return sendSuccess(res, { user }, "User summary retrieved");
});
