import { UserModel } from "../users/user.model";
import { LostItemModel } from "../lost-items/lostItem.model";
import { FoundItemModel } from "../found-items/foundItem.model";
import { ClaimModel } from "../claims/claim.model";
import { MatchModel } from "../matching/matching.model";
import { ReportModel } from "../reports/report.model";
import { ActivityLogModel } from "./activityLog.model";
import {
  ClaimStatus,
  ItemStatus,
  ReportStatus,
  UserRole,
} from "../../constants";
import { ApiError } from "../../utils/ApiError";
import { escapeRegex, isValidObjectId } from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { logAdminAction } from "../../services/activityLogService";
import { deleteFromCloudinary } from "../../services/cloudinaryService";

export async function getDashboardAnalytics() {
  const [
    totalUsers,
    suspendedUsers,
    totalLostItems,
    totalFoundItems,
    returnedLost,
    returnedFound,
    pendingClaims,
    approvedClaims,
    totalMatches,
    pendingReports,
  ] = await Promise.all([
    UserModel.countDocuments(),
    UserModel.countDocuments({ isSuspended: true }),
    LostItemModel.countDocuments(),
    FoundItemModel.countDocuments(),
    LostItemModel.countDocuments({ status: ItemStatus.RETURNED }),
    FoundItemModel.countDocuments({ status: ItemStatus.RETURNED }),
    ClaimModel.countDocuments({ status: ClaimStatus.PENDING }),
    ClaimModel.countDocuments({ status: ClaimStatus.APPROVED }),
    MatchModel.countDocuments(),
    ReportModel.countDocuments({ status: ReportStatus.PENDING }),
  ]);

  const totalItems = totalLostItems + totalFoundItems;
  const totalReturned = returnedLost + returnedFound;
  const resolutionRate =
    totalItems > 0 ? Math.round((totalReturned / totalItems) * 100) : 0;

  return {
    users: { total: totalUsers, suspended: suspendedUsers },
    items: {
      total: totalItems,
      lost: totalLostItems,
      found: totalFoundItems,
      returned: totalReturned,
      resolutionRate,
    },
    claims: { pending: pendingClaims, approved: approvedClaims },
    matches: { total: totalMatches },
    reports: { pending: pendingReports },
  };
}

export async function listUsers(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter: Record<string, unknown> = {};

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ fullName: regex }, { email: regex }, { studentId: regex }];
  }
  if (typeof query.role === "string" && query.role.trim()) {
    filter.role = query.role.trim();
  }
  if (query.isSuspended === "true") filter.isSuspended = true;
  if (query.isSuspended === "false") filter.isSuspended = false;

  const [items, total] = await Promise.all([
    UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    UserModel.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function setUserSuspension(
  actorId: string,
  targetUserId: string,
  isSuspended: boolean,
  reason?: string
) {
  if (!isValidObjectId(targetUserId)) throw ApiError.badRequest("Invalid user ID");
  if (actorId === targetUserId) {
    throw ApiError.badRequest("You cannot suspend your own account");
  }

  const user = await UserModel.findByIdAndUpdate(
    targetUserId,
    {
      $set: {
        isSuspended,
        suspendedReason: isSuspended ? reason ?? "Policy violation" : undefined,
        ...(isSuspended ? { refreshTokens: [] } : {}),
      },
    },
    { new: true }
  );
  if (!user) throw ApiError.notFound("User not found");

  await logAdminAction({
    actorId,
    action: isSuspended ? "USER_SUSPENDED" : "USER_UNSUSPENDED",
    targetType: "user",
    targetId: targetUserId,
    details: { reason },
  });

  return user;
}

export async function updateUserRole(
  actorId: string,
  targetUserId: string,
  role: UserRole
) {
  if (!isValidObjectId(targetUserId)) throw ApiError.badRequest("Invalid user ID");
  const user = await UserModel.findByIdAndUpdate(
    targetUserId,
    { $set: { role } },
    { new: true }
  );
  if (!user) throw ApiError.notFound("User not found");

  await logAdminAction({
    actorId,
    action: "USER_ROLE_UPDATED",
    targetType: "user",
    targetId: targetUserId,
    details: { newRole: role },
  });

  return user;
}

export async function listAllClaims(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter: Record<string, unknown> = {};
  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  const [items, total] = await Promise.all([
    ClaimModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("claimantId", "fullName email department")
      .populate("ownerId", "fullName email department"),
    ClaimModel.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function moderateDeleteLostItem(actorId: string, itemId: string) {
  if (!isValidObjectId(itemId)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findByIdAndDelete(itemId);
  if (!item) throw ApiError.notFound("Lost item not found");

  await Promise.all(
    item.images.map((img) => deleteFromCloudinary(img.publicId).catch(() => undefined))
  );

  await logAdminAction({
    actorId,
    action: "LOST_ITEM_MODERATED_DELETE",
    targetType: "lost_item",
    targetId: itemId,
    details: { title: item.title },
  });
}

export async function moderateDeleteFoundItem(actorId: string, itemId: string) {
  if (!isValidObjectId(itemId)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findByIdAndDelete(itemId);
  if (!item) throw ApiError.notFound("Found item not found");

  await Promise.all(
    item.images.map((img) => deleteFromCloudinary(img.publicId).catch(() => undefined))
  );

  await logAdminAction({
    actorId,
    action: "FOUND_ITEM_MODERATED_DELETE",
    targetType: "found_item",
    targetId: itemId,
    details: { title: item.title },
  });
}

export async function listActivityLogs(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 25);
  const [items, total] = await Promise.all([
    ActivityLogModel.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("actorId", "fullName email role"),
    ActivityLogModel.countDocuments(),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}
