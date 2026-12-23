import type { Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as notificationService from "./notification.service";

export const listMyNotifications = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await notificationService.listMyNotifications(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(
      res,
      { notifications: result.items, unreadCount: result.unreadCount },
      "Notifications retrieved",
      HTTP_STATUS.OK,
      result.meta
    );
  }
);

export const markRead = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const notification = await notificationService.markNotificationRead(
      req.user!.id,
      String(req.params.id)
    );
    return sendSuccess(res, { notification }, "Notification marked as read");
  }
);

export const markUnread = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const notification = await notificationService.markNotificationUnread(
      req.user!.id,
      String(req.params.id)
    );
    return sendSuccess(res, { notification }, "Notification marked as unread");
  }
);

export const markAllRead = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await notificationService.markAllRead(req.user!.id);
    return sendSuccess(res, result, "All notifications marked as read");
  }
);

export const deleteNotification = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await notificationService.deleteNotification(req.user!.id, String(req.params.id));
    return sendSuccess(res, {}, "Notification deleted");
  }
);
