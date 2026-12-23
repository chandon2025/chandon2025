import type { NextFunction, Response } from "express";
import type { AuthenticatedRequest } from "../types";
import { UserRole } from "../constants";
import { ApiError } from "../utils/ApiError";
import { verifyAccessToken } from "../utils/jwt";
import { UserModel } from "../modules/users/user.model";

export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

    if (!token) {
      next(ApiError.unauthorized("Access token is missing"));
      return;
    }

    const decoded = verifyAccessToken(token);
    if (decoded.tokenType !== "access") {
      next(ApiError.unauthorized("Invalid token type"));
      return;
    }

    const user = await UserModel.findById(decoded.userId).select(
      "_id email role fullName isSuspended"
    );

    if (!user) {
      next(ApiError.unauthorized("Account no longer exists"));
      return;
    }

    if (user.isSuspended) {
      next(ApiError.forbidden("Your account has been suspended. Contact campus admin."));
      return;
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : ApiError.unauthorized("Invalid or expired access token")
    );
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized());
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(ApiError.forbidden("Insufficient role permissions"));
      return;
    }
    next();
  };
}
