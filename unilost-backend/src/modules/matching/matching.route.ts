import { Router } from "express";
import { UserRole } from "../../constants";
import { authenticate, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import * as matchingController from "./matching.controller";
import { runMatchingSchema, updateMatchStatusSchema } from "./matching.validation";

const router = Router();

router.use(authenticate);

router.get("/", matchingController.listMatches);
router.get("/weights", matchingController.getWeights);
router.post(
  "/run",
  authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validate(runMatchingSchema),
  matchingController.runMatching
);
router.patch(
  "/:id/status",
  validate(updateMatchStatusSchema),
  matchingController.updateMatchStatus
);

export const matchingRoutes = router;
