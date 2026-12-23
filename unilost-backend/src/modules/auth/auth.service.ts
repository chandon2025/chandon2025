import { UserModel } from "../users/user.model";
import { ApiError } from "../../utils/ApiError";
import { comparePassword, hashPassword } from "../../utils/password";
import {
  generateRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";
import {
  buildPasswordResetEmail,
  buildVerificationEmail,
  sendEmail,
} from "../../services/emailService";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "./auth.interface";

const MAX_ACTIVE_SESSIONS = 5;

async function issueTokenPair(user: {
  _id: { toString(): string };
  email: string;
  role: import("../../constants").UserRole;
}) {
  const payload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const accessToken = signAccessToken(payload);
  const { token: refreshToken, jti, expiresAt } = signRefreshToken(payload);
  const tokenHash = hashToken(refreshToken);

  return { accessToken, refreshToken, jti, expiresAt, tokenHash };
}

export async function registerUser(input: RegisterInput) {
  const existingEmail = await UserModel.findOne({ email: input.email });
  if (existingEmail) {
    throw ApiError.conflict("An account with this email already exists");
  }

  const existingStudentId = await UserModel.findOne({ studentId: input.studentId });
  if (existingStudentId) {
    throw ApiError.conflict("This student ID is already registered");
  }

  const hashedPassword = await hashPassword(input.password);
  const rawVerificationToken = generateRandomToken(32);

  const user = await UserModel.create({
    ...input,
    password: hashedPassword,
    emailVerificationTokenHash: hashToken(rawVerificationToken),
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const { accessToken, refreshToken, jti, expiresAt, tokenHash } =
    await issueTokenPair(user);

  await UserModel.findByIdAndUpdate(user._id, {
    $push: {
      refreshTokens: {
        tokenHash,
        jti,
        expiresAt,
      },
    },
  });

  const emailContent = buildVerificationEmail(user.fullName, rawVerificationToken);
  await sendEmail({ to: user.email, ...emailContent });

  const safeUser = await UserModel.findById(user._id);
  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await UserModel.findOne({ email: input.email }).select(
    "+password +refreshTokens"
  );
  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (user.isSuspended) {
    throw ApiError.forbidden("Your account is suspended. Please contact admin.");
  }

  const isPasswordValid = await comparePassword(input.password, user.password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const { accessToken, refreshToken, jti, expiresAt, tokenHash } =
    await issueTokenPair(user);

  // Prune expired sessions and cap active refresh tokens per user
  const now = new Date();
  const activeTokens = (user.refreshTokens ?? [])
    .filter((t) => t.expiresAt > now)
    .slice(-(MAX_ACTIVE_SESSIONS - 1));

  activeTokens.push({
    tokenHash,
    jti,
    expiresAt,
    createdAt: now,
  });

  user.refreshTokens = activeTokens;
  await user.save();

  const safeUser = await UserModel.findById(user._id);
  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
}

export async function refreshAuthTokens(rawRefreshToken: string) {
  if (!rawRefreshToken) {
    throw ApiError.unauthorized("Refresh token is missing");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  if (decoded.tokenType !== "refresh") {
    throw ApiError.unauthorized("Invalid refresh token type");
  }

  const user = await UserModel.findById(decoded.userId).select("+refreshTokens");
  if (!user) {
    throw ApiError.unauthorized("Account no longer exists");
  }
  if (user.isSuspended) {
    throw ApiError.forbidden("Account is suspended");
  }

  const incomingHash = hashToken(rawRefreshToken);
  const tokenIndex = (user.refreshTokens ?? []).findIndex(
    (t) => t.tokenHash === incomingHash && t.expiresAt > new Date()
  );

  if (tokenIndex === -1) {
    // Possible refresh token reuse — revoke all sessions defensively
    user.refreshTokens = [];
    await user.save();
    throw ApiError.unauthorized("Refresh token has been revoked or reused");
  }

  // Rotate refresh token
  user.refreshTokens.splice(tokenIndex, 1);
  const { accessToken, refreshToken, jti, expiresAt, tokenHash } =
    await issueTokenPair(user);

  user.refreshTokens.push({
    tokenHash,
    jti,
    expiresAt,
    createdAt: new Date(),
  });
  await user.save();

  return { accessToken, refreshToken };
}

export async function logoutUser(userId: string, rawRefreshToken?: string) {
  if (!rawRefreshToken) {
    await UserModel.findByIdAndUpdate(userId, { $set: { refreshTokens: [] } });
    return;
  }

  const tokenHash = hashToken(rawRefreshToken);
  await UserModel.findByIdAndUpdate(userId, {
    $pull: { refreshTokens: { tokenHash } },
  });
}

export async function requestPasswordReset(email: string) {
  const user = await UserModel.findOne({ email });
  // Always succeed publicly to prevent email enumeration
  if (!user) return;

  const rawToken = generateRandomToken(32);
  user.passwordResetTokenHash = hashToken(rawToken);
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const emailContent = buildPasswordResetEmail(user.fullName, rawToken);
  await sendEmail({ to: user.email, ...emailContent });
}

export async function resetPassword(input: ResetPasswordInput) {
  const tokenHash = hashToken(input.token);
  const user = await UserModel.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires +refreshTokens");

  if (!user) {
    throw ApiError.badRequest("Invalid or expired password reset token");
  }

  user.password = await hashPassword(input.newPassword);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = [];
  await user.save();
}

export async function verifyEmail(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const user = await UserModel.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
  }).select("+emailVerificationTokenHash +emailVerificationExpires");

  if (!user) {
    throw ApiError.badRequest("Invalid or expired verification token");
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await UserModel.findById(userId).select("+password +refreshTokens");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const isCurrentValid = await comparePassword(input.currentPassword, user.password);
  if (!isCurrentValid) {
    throw ApiError.badRequest("Current password is incorrect");
  }

  user.password = await hashPassword(input.newPassword);
  user.refreshTokens = [];
  await user.save();
}
