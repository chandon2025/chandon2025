import type { Request } from "express";
import type { UserRole } from "../constants";

export interface ImageAsset {
  url: string;
  publicId: string;
}

export interface ContactInformation {
  name?: string;
  email?: string;
  phone?: string;
  preferredMethod?: "email" | "phone" | "in_app";
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  tokenType: "access" | "refresh";
  jti?: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}
