import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env";
import { HTTP_STATUS } from "../constants";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  let statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = "Internal server error";
  let errors: unknown[] = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = HTTP_STATUS.UNPROCESSABLE_ENTITY;
    message = "Validation failed";
    errors = err.errors.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (err instanceof multer.MulterError) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Image exceeds max size of ${env.MAX_UPLOAD_FILE_SIZE_MB}MB`
        : err.code === "LIMIT_FILE_COUNT"
          ? `Maximum ${env.MAX_UPLOAD_FILES} images allowed per upload`
          : err.message;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = HTTP_STATUS.UNPROCESSABLE_ENTITY;
    message = "Database validation failed";
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = `Invalid identifier for field "${err.path}"`;
  } else if (
    err &&
    typeof err === "object" &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    statusCode = HTTP_STATUS.CONFLICT;
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const fields = Object.keys(keyValue);
    message = fields.length
      ? `Duplicate value for field(s): ${fields.join(", ")}`
      : "Resource already exists";
    errors = fields.map((field) => ({ field, message: `${field} is already in use` }));
  } else if (err instanceof Error) {
    if (err.name === "JsonWebTokenError") {
      statusCode = HTTP_STATUS.UNAUTHORIZED;
      message = "Invalid authentication token";
    } else if (err.name === "TokenExpiredError") {
      statusCode = HTTP_STATUS.UNAUTHORIZED;
      message = "Authentication token expired";
    } else {
      message = env.NODE_ENV === "production" ? "Internal server error" : err.message;
    }
  }

  if (statusCode >= 500) {
    logger.error("Unhandled server error", err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(env.NODE_ENV === "development" && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
}
