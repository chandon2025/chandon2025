import type { FilterQuery } from "mongoose";
import { LostItemModel } from "./lostItem.model";
import type { ILostItem } from "./lostItem.interface";
import { ItemStatus, NotificationType, UserRole } from "../../constants";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { escapeRegex, isValidObjectId } from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { parseSort } from "../../helpers/queryBuilder";
import {
  deleteFromCloudinary,
  uploadMultipleBuffers,
} from "../../services/cloudinaryService";
import { createNotification } from "../notifications/notification.service";
import { runMatchingForLostItem } from "../matching/matching.service";
import type { AuthenticatedUser } from "../../types";

function assertCanModify(item: ILostItem, actor: AuthenticatedUser) {
  const isOwner = item.userId.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden("You can only modify your own lost item reports");
  }
}

export async function createLostItem(
  userId: string,
  payload: {
    title: string;
    description: string;
    category: string;
    location: string;
    lostDate: Date;
    images?: { url: string; publicId: string }[];
    contactInformation?: Record<string, unknown>;
  },
  files: Express.Multer.File[] = []
) {
  const uploaded = files.length
    ? await uploadMultipleBuffers(files, "lost-items")
    : [];
  const images = [...(payload.images ?? []), ...uploaded].slice(
    0,
    env.MAX_UPLOAD_FILES
  );

  const item = await LostItemModel.create({
    title: payload.title,
    description: payload.description,
    category: payload.category,
    location: payload.location,
    lostDate: payload.lostDate,
    contactInformation: payload.contactInformation ?? {},
    images,
    userId,
  });

  // Run smart matching asynchronously without failing creation
  await runMatchingForLostItem(item).catch(() => undefined);

  return item.populate("userId", "fullName email department avatar");
}

export async function listLostItems(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<ILostItem> = { isArchived: false };

  if (query.includeArchived === "true") {
    delete filter.isArchived;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { location: regex },
      { category: regex },
    ];
  }

  if (typeof query.category === "string" && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, "i");
  }

  if (typeof query.location === "string" && query.location.trim()) {
    filter.location = new RegExp(escapeRegex(query.location.trim()), "i");
  }

  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  if (query.fromDate || query.toDate) {
    const dateFilter: Record<string, Date> = {};
    if (query.fromDate) dateFilter.$gte = new Date(String(query.fromDate));
    if (query.toDate) dateFilter.$lte = new Date(String(query.toDate));
    filter.lostDate = dateFilter;
  }

  const sort = parseSort(query.sort, ["createdAt", "lostDate", "title", "status"]);

  const [items, total] = await Promise.all([
    LostItemModel.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("userId", "fullName email department avatar"),
    LostItemModel.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function listMyLostItems(
  userId: string,
  query: Record<string, unknown>
) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<ILostItem> = { userId };

  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }
  if (query.isArchived === "true") filter.isArchived = true;
  if (query.isArchived === "false") filter.isArchived = false;

  const [items, total] = await Promise.all([
    LostItemModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    LostItemModel.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getLostItemById(id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id).populate(
    "userId",
    "fullName email department semester avatar isEmailVerified"
  );
  if (!item) throw ApiError.notFound("Lost item not found");
  return item;
}

export async function updateLostItem(
  id: string,
  actor: AuthenticatedUser,
  payload: Record<string, unknown>,
  files: Express.Multer.File[] = []
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id);
  if (!item) throw ApiError.notFound("Lost item not found");
  assertCanModify(item, actor);

  if (files.length) {
    if (item.images.length + files.length > env.MAX_UPLOAD_FILES) {
      throw ApiError.badRequest(
        `Maximum ${env.MAX_UPLOAD_FILES} images allowed per item`
      );
    }
    const uploaded = await uploadMultipleBuffers(files, "lost-items");
    item.images.push(...uploaded);
  }

  Object.assign(item, payload);
  await item.save();
  await runMatchingForLostItem(item).catch(() => undefined);

  return item.populate("userId", "fullName email department avatar");
}

export async function deleteLostItemImage(
  id: string,
  actor: AuthenticatedUser,
  publicId: string
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id);
  if (!item) throw ApiError.notFound("Lost item not found");
  assertCanModify(item, actor);

  const exists = item.images.some((img) => img.publicId === publicId);
  if (!exists) throw ApiError.notFound("Image not found on this item");

  item.images = item.images.filter((img) => img.publicId !== publicId);
  await item.save();
  await deleteFromCloudinary(publicId).catch(() => undefined);
  return item;
}

export async function updateLostItemStatus(
  id: string,
  actor: AuthenticatedUser,
  status: ItemStatus
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id);
  if (!item) throw ApiError.notFound("Lost item not found");
  assertCanModify(item, actor);

  item.status = status;
  await item.save();

  await createNotification({
    recipientId: item.userId.toString(),
    type:
      status === ItemStatus.RETURNED
        ? NotificationType.ITEM_RETURNED
        : NotificationType.ITEM_STATUS_UPDATED,
    title:
      status === ItemStatus.RETURNED
        ? "Item marked as returned"
        : "Lost item status updated",
    message: `Your lost item "${item.title}" is now marked as ${status}.`,
    relatedItemType: "lost",
    relatedItemId: item._id.toString(),
  }).catch(() => undefined);

  return item;
}

export async function archiveLostItem(
  id: string,
  actor: AuthenticatedUser,
  isArchived: boolean
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id);
  if (!item) throw ApiError.notFound("Lost item not found");
  assertCanModify(item, actor);

  item.isArchived = isArchived;
  await item.save();
  return item;
}

export async function deleteLostItem(id: string, actor: AuthenticatedUser) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid lost item ID");
  const item = await LostItemModel.findById(id);
  if (!item) throw ApiError.notFound("Lost item not found");
  assertCanModify(item, actor);

  const publicIds = item.images.map((img) => img.publicId);
  await item.deleteOne();
  await Promise.all(
    publicIds.map((pid) => deleteFromCloudinary(pid).catch(() => undefined))
  );
}
