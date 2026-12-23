import type { FilterQuery } from "mongoose";
import { FoundItemModel } from "./foundItem.model";
import type { IFoundItem } from "./foundItem.interface";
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
import { runMatchingForFoundItem } from "../matching/matching.service";
import type { AuthenticatedUser } from "../../types";

function assertCanModify(item: IFoundItem, actor: AuthenticatedUser) {
  const isOwner = item.finderId.toString() === actor.id;
  const isAdmin =
    actor.role === UserRole.ADMIN || actor.role === UserRole.SUPER_ADMIN;
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden("You can only modify your own found item reports");
  }
}

export async function createFoundItem(
  finderId: string,
  payload: {
    title: string;
    description: string;
    category: string;
    foundLocation: string;
    foundDate: Date;
    images?: { url: string; publicId: string }[];
    contactInformation?: Record<string, unknown>;
  },
  files: Express.Multer.File[] = []
) {
  const uploaded = files.length
    ? await uploadMultipleBuffers(files, "found-items")
    : [];
  const images = [...(payload.images ?? []), ...uploaded].slice(
    0,
    env.MAX_UPLOAD_FILES
  );

  const item = await FoundItemModel.create({
    title: payload.title,
    description: payload.description,
    category: payload.category,
    foundLocation: payload.foundLocation,
    foundDate: payload.foundDate,
    contactInformation: payload.contactInformation ?? {},
    images,
    finderId,
  });

  await runMatchingForFoundItem(item).catch(() => undefined);

  return item.populate("finderId", "fullName email department avatar");
}

export async function listFoundItems(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<IFoundItem> = { isArchived: false };

  if (query.includeArchived === "true") {
    delete filter.isArchived;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { foundLocation: regex },
      { category: regex },
    ];
  }

  if (typeof query.category === "string" && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, "i");
  }

  if (typeof query.location === "string" && query.location.trim()) {
    filter.foundLocation = new RegExp(escapeRegex(query.location.trim()), "i");
  }

  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }

  if (query.fromDate || query.toDate) {
    const dateFilter: Record<string, Date> = {};
    if (query.fromDate) dateFilter.$gte = new Date(String(query.fromDate));
    if (query.toDate) dateFilter.$lte = new Date(String(query.toDate));
    filter.foundDate = dateFilter;
  }

  const sort = parseSort(query.sort, ["createdAt", "foundDate", "title", "status"]);

  const [items, total] = await Promise.all([
    FoundItemModel.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("finderId", "fullName email department avatar"),
    FoundItemModel.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function listMyFoundItems(
  finderId: string,
  query: Record<string, unknown>
) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<IFoundItem> = { finderId };

  if (typeof query.status === "string" && query.status.trim()) {
    filter.status = query.status.trim();
  }
  if (query.isArchived === "true") filter.isArchived = true;
  if (query.isArchived === "false") filter.isArchived = false;

  const [items, total] = await Promise.all([
    FoundItemModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    FoundItemModel.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getFoundItemById(id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id).populate(
    "finderId",
    "fullName email department semester avatar isEmailVerified"
  );
  if (!item) throw ApiError.notFound("Found item not found");
  return item;
}

export async function updateFoundItem(
  id: string,
  actor: AuthenticatedUser,
  payload: Record<string, unknown>,
  files: Express.Multer.File[] = []
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id);
  if (!item) throw ApiError.notFound("Found item not found");
  assertCanModify(item, actor);

  if (files.length) {
    if (item.images.length + files.length > env.MAX_UPLOAD_FILES) {
      throw ApiError.badRequest(
        `Maximum ${env.MAX_UPLOAD_FILES} images allowed per item`
      );
    }
    const uploaded = await uploadMultipleBuffers(files, "found-items");
    item.images.push(...uploaded);
  }

  Object.assign(item, payload);
  await item.save();
  await runMatchingForFoundItem(item).catch(() => undefined);

  return item.populate("finderId", "fullName email department avatar");
}

export async function deleteFoundItemImage(
  id: string,
  actor: AuthenticatedUser,
  publicId: string
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id);
  if (!item) throw ApiError.notFound("Found item not found");
  assertCanModify(item, actor);

  const exists = item.images.some((img) => img.publicId === publicId);
  if (!exists) throw ApiError.notFound("Image not found on this item");

  item.images = item.images.filter((img) => img.publicId !== publicId);
  await item.save();
  await deleteFromCloudinary(publicId).catch(() => undefined);
  return item;
}

export async function updateFoundItemStatus(
  id: string,
  actor: AuthenticatedUser,
  status: ItemStatus
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id);
  if (!item) throw ApiError.notFound("Found item not found");
  assertCanModify(item, actor);

  item.status = status;
  await item.save();

  await createNotification({
    recipientId: item.finderId.toString(),
    type:
      status === ItemStatus.RETURNED
        ? NotificationType.ITEM_RETURNED
        : NotificationType.ITEM_STATUS_UPDATED,
    title:
      status === ItemStatus.RETURNED
        ? "Found item returned"
        : "Found item status updated",
    message: `Your found item "${item.title}" is now marked as ${status}.`,
    relatedItemType: "found",
    relatedItemId: item._id.toString(),
  }).catch(() => undefined);

  return item;
}

export async function archiveFoundItem(
  id: string,
  actor: AuthenticatedUser,
  isArchived: boolean
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id);
  if (!item) throw ApiError.notFound("Found item not found");
  assertCanModify(item, actor);

  item.isArchived = isArchived;
  await item.save();
  return item;
}

export async function deleteFoundItem(id: string, actor: AuthenticatedUser) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid found item ID");
  const item = await FoundItemModel.findById(id);
  if (!item) throw ApiError.notFound("Found item not found");
  assertCanModify(item, actor);

  const publicIds = item.images.map((img) => img.publicId);
  await item.deleteOne();
  await Promise.all(
    publicIds.map((pid) => deleteFromCloudinary(pid).catch(() => undefined))
  );
}
