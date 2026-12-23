export enum UserRole {
  STUDENT = "student",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
}

export enum ItemStatus {
  OPEN = "Open",
  MATCHED = "Matched",
  RETURNED = "Returned",
  CLOSED = "Closed",
}

export enum ItemType {
  LOST = "lost",
  FOUND = "found",
}

export enum ClaimStatus {
  PENDING = "Pending",
  APPROVED = "Approved",
  REJECTED = "Rejected",
  CANCELLED = "Cancelled",
}

export enum NotificationType {
  NEW_MATCH = "NEW_MATCH",
  NEW_CLAIM = "NEW_CLAIM",
  CLAIM_APPROVED = "CLAIM_APPROVED",
  CLAIM_REJECTED = "CLAIM_REJECTED",
  ITEM_RETURNED = "ITEM_RETURNED",
  ITEM_STATUS_UPDATED = "ITEM_STATUS_UPDATED",
}

export enum ReportStatus {
  PENDING = "Pending",
  REVIEWED = "Reviewed",
  RESOLVED = "Resolved",
  DISMISSED = "Dismissed",
}

export enum ReportTargetType {
  LOST_ITEM = "lost_item",
  FOUND_ITEM = "found_item",
  CLAIM = "claim",
  USER = "user",
}

export enum MatchStatus {
  SUGGESTED = "Suggested",
  REVIEWED = "Reviewed",
  DISMISSED = "Dismissed",
  CONFIRMED = "Confirmed",
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const REFRESH_TOKEN_COOKIE = "unilost_refresh_token";
