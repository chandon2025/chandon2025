import type { ClientSession } from "mongoose";
import { NotificationModel } from "./notification.model";
import type { NotificationType } from "../../constants";
import { emitToUser } from "../../sockets";
import { ApiError } from "../../utils/ApiError";
import { isValidObjectId } from "../../utils/sanitize";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";

export interface CreateNotificationInput {
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedItemType?: "lost" | "found" | "claim" | "match";
  relatedItemId?: string;
}

export async function createNotification(
  input: CreateNotificationInput,
  session?: ClientSession
) {
  const [notification] = await NotificationModel.create([input], { session });

  emitToUser(input.recipientId, "notification:new", notification.toJSON());
  return notification;
}

export async function listMyNotifications(
  userId: string,
  query: Record<string, unknown>
) {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter: Record<string, unknown> = { recipientId: userId };

  if (query.isRead === "true") filter.isRead = true;
  if (query.isRead === "false") filter.isRead = false;

  const [items, total, unreadCount] = await Promise.all([
    NotificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    NotificationModel.countDocuments(filter),
    NotificationModel.countDocuments({ recipientId: userId, isRead: false }),
  ]);

  return {
    items,
    unreadCount,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function markNotificationRead(userId: string, id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid notification ID");
  const updated = await NotificationModel.findOneAndUpdate(
    { _id: id, recipientId: userId },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  );
  if (!updated) throw ApiError.notFound("Notification not found");
  return updated;
}

export async function markNotificationUnread(userId: string, id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid notification ID");
  const updated = await NotificationModel.findOneAndUpdate(
    { _id: id, recipientId: userId },
    { $set: { isRead: false }, $unset: { readAt: 1 } },
    { new: true }
  );
  if (!updated) throw ApiError.notFound("Notification not found");
  return updated;
}

export async function markAllRead(userId: string) {
  const result = await NotificationModel.updateMany(
    { recipientId: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
  return { modifiedCount: result.modifiedCount };
}

export async function deleteNotification(userId: string, id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid notification ID");
  const deleted = await NotificationModel.findOneAndDelete({
    _id: id,
    recipientId: userId,
  });
  if (!deleted) throw ApiError.notFound("Notification not found");
}
