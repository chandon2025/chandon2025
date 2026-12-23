import type { CookieOptions, Request, Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { env } from "../../config/env";
import { HTTP_STATUS, REFRESH_TOKEN_COOKIE } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as authService from "./auth.service";

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, refreshCookieOptions);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    "Account registered successfully",
    HTTP_STATUS.CREATED
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);
  res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, refreshCookieOptions);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    "Logged in successfully"
  );
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token =
    (req.body?.refreshToken as string | undefined) ||
    (req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined);

  const tokens = await authService.refreshAuthTokens(token ?? "");
  res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, refreshCookieOptions);
  return sendSuccess(res, tokens, "Tokens refreshed successfully");
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const token =
    (req.body?.refreshToken as string | undefined) ||
    (req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined);

  await authService.logoutUser(req.user!.id, token);
  res.clearCookie(REFRESH_TOKEN_COOKIE, { path: "/" });
  return sendSuccess(res, {}, "Logged out successfully");
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.requestPasswordReset(req.body.email);
  return sendSuccess(
    res,
    {},
    "If an account with that email exists, a password reset link has been sent."
  );
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body);
  res.clearCookie(REFRESH_TOKEN_COOKIE, { path: "/" });
  return sendSuccess(res, {}, "Password reset successfully");
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  await authService.verifyEmail(req.body.token);
  return sendSuccess(res, {}, "Email verified successfully");
});

export const changePassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await authService.changePassword(req.user!.id, req.body);
    res.clearCookie(REFRESH_TOKEN_COOKIE, { path: "/" });
    return sendSuccess(res, {}, "Password changed successfully. Please sign in again.");
  }
);
