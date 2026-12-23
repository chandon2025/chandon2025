import { Router } from "express";
import { authenticate } from "../../middlewares/auth";
import { uploadImages } from "../../middlewares/upload";
import { validate } from "../../middlewares/validate";
import * as foundItemController from "./foundItem.controller";
import {
  archiveFoundItemSchema,
  createFoundItemSchema,
  deleteFoundImageSchema,
  updateFoundItemSchema,
  updateFoundItemStatusSchema,
} from "./foundItem.validation";

const router = Router();

router.get("/my-items", authenticate, foundItemController.listMyFoundItems);
router.get("/", foundItemController.listFoundItems);
router.get("/:id", foundItemController.getFoundItemById);

router.post(
  "/",
  authenticate,
  uploadImages.array("images", 5),
  validate(createFoundItemSchema),
  foundItemController.createFoundItem
);

router.patch(
  "/:id/status",
  authenticate,
  validate(updateFoundItemStatusSchema),
  foundItemController.updateFoundItemStatus
);

router.patch(
  "/:id/archive",
  authenticate,
  validate(archiveFoundItemSchema),
  foundItemController.archiveFoundItem
);

router.delete(
  "/:id/images",
  authenticate,
  validate(deleteFoundImageSchema),
  foundItemController.deleteFoundItemImage
);

router.patch(
  "/:id",
  authenticate,
  uploadImages.array("images", 5),
  validate(updateFoundItemSchema),
  foundItemController.updateFoundItem
);

router.delete("/:id", authenticate, foundItemController.deleteFoundItem);

export const foundItemRoutes = router;
