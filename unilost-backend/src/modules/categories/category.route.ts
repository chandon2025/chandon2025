import { Router } from "express";
import { UserRole } from "../../constants";
import { authenticate, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import * as categoryController from "./category.controller";
import { createCategorySchema, updateCategorySchema } from "./category.validation";

const router = Router();

router.get("/", categoryController.getCategories);
router.post(
  "/",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validate(createCategorySchema),
  categoryController.createCategory
);
router.patch(
  "/:id",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validate(updateCategorySchema),
  categoryController.updateCategory
);
router.delete(
  "/:id",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  categoryController.deleteCategory
);

export const categoryRoutes = router;
