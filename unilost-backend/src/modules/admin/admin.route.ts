import { Router } from "express";
import { UserRole } from "../../constants";
import { authenticate, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import * as adminController from "./admin.controller";
import { suspendUserSchema, updateUserRoleSchema } from "./admin.validation";

const router = Router();

router.use(authenticate);
router.use(authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN));

router.get("/analytics", adminController.getAnalytics);
router.get("/users", adminController.listUsers);
router.patch(
  "/users/:id/suspend",
  validate(suspendUserSchema),
  adminController.suspendUser
);
router.patch(
  "/users/:id/role",
  authorize(UserRole.SUPER_ADMIN),
  validate(updateUserRoleSchema),
  adminController.updateUserRole
);

router.get("/lost-items", adminController.listLostItems);
router.delete("/lost-items/:id", adminController.deleteLostItem);
router.get("/found-items", adminController.listFoundItems);
router.delete("/found-items/:id", adminController.deleteFoundItem);
router.get("/claims", adminController.listClaims);
router.get("/activity-logs", adminController.listActivityLogs);

export const adminRoutes = router;
