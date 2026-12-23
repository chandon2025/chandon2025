import type { Response } from "express";
import { HTTP_STATUS } from "../constants";
import type { PaginationMeta } from "../types";

export interface ApiResponsePayload<T = unknown> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = "Operation successful",
  statusCode: number = HTTP_STATUS.OK,
  meta?: PaginationMeta
): Response<ApiResponsePayload<T>> {
  const payload: ApiResponsePayload<T> = {
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
}
