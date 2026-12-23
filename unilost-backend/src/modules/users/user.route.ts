import { Router } from "express";
import { authenticate } from "../../middlewares/auth";
import { uploadSingleImage } from "../../middlewares/upload";
import { validate } from "../../middlewares/validate";
import * as userController from "./user.controller";
import { updateProfileSchema, userIdParamSchema } from "./user.validation";

const router = Router();

router.get("/me", authenticate, userController.getMe);
router.patch("/me", authenticate, validate(updateProfileSchema), userController.updateMe);
router.post(
  "/me/avatar",
  authenticate,
  uploadSingleImage.single("image"),
  userController.uploadAvatar
);
router.get("/:id", authenticate, validate(userIdParamSchema), userController.getPublicUser);

export const userRoutes = router;
