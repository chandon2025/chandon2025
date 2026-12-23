import { Router } from "express";
import { authenticate } from "../../middlewares/auth";
import { uploadImages } from "../../middlewares/upload";
import { validate } from "../../middlewares/validate";
import * as lostItemController from "./lostItem.controller";
import {
  archiveLostItemSchema,
  createLostItemSchema,
  deleteImageSchema,
  updateLostItemSchema,
  updateLostItemStatusSchema,
} from "./lostItem.validation";

const router = Router();

router.get("/my-items", authenticate, lostItemController.listMyLostItems);
router.get("/", lostItemController.listLostItems);
router.get("/:id", lostItemController.getLostItemById);

router.post(
  "/",
  authenticate,
  uploadImages.array("images", 5),
  validate(createLostItemSchema),
  lostItemController.createLostItem
);

router.patch(
  "/:id/status",
  authenticate,
  validate(updateLostItemStatusSchema),
  lostItemController.updateLostItemStatus
);

router.patch(
  "/:id/archive",
  authenticate,
  validate(archiveLostItemSchema),
  lostItemController.archiveLostItem
);

router.delete(
  "/:id/images",
  authenticate,
  validate(deleteImageSchema),
  lostItemController.deleteLostItemImage
);

router.patch(
  "/:id",
  authenticate,
  uploadImages.array("images", 5),
  validate(updateLostItemSchema),
  lostItemController.updateLostItem
);

router.delete("/:id", authenticate, lostItemController.deleteLostItem);

export const lostItemRoutes = router;
