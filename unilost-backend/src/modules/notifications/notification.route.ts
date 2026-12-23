import { Router } from "express";
import { authenticate } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import * as notificationController from "./notification.controller";
import { notificationIdParamSchema } from "./notification.validation";

const router = Router();

router.use(authenticate);

router.get("/", notificationController.listMyNotifications);
router.patch("/mark-all-read", notificationController.markAllRead);
router.patch(
  "/:id/read",
  validate(notificationIdParamSchema),
  notificationController.markRead
);
router.patch(
  "/:id/unread",
  validate(notificationIdParamSchema),
  notificationController.markUnread
);
router.delete(
  "/:id",
  validate(notificationIdParamSchema),
  notificationController.deleteNotification
);

export const notificationRoutes = router;
