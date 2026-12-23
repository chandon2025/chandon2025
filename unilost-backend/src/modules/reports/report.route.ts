import { Router } from "express";
import { UserRole } from "../../constants";
import { authenticate, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import * as reportController from "./report.controller";
import { createReportSchema, updateReportStatusSchema } from "./report.validation";

const router = Router();

router.use(authenticate);

router.post("/", validate(createReportSchema), reportController.createReport);
router.get(
  "/",
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  reportController.listReports
);
router.patch(
  "/:id/status",
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validate(updateReportStatusSchema),
  reportController.updateReportStatus
);

export const reportRoutes = router;
