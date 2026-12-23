import { Router } from "express";
import { authenticate } from "../../middlewares/auth";
import { uploadImages } from "../../middlewares/upload";
import { validate } from "../../middlewares/validate";
import * as claimController from "./claim.controller";
import { createClaimSchema, reviewClaimSchema } from "./claim.validation";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  uploadImages.array("proofImages", 5),
  validate(createClaimSchema),
  claimController.createClaim
);
router.get("/my-claims", claimController.listMyClaims);
router.get("/received", claimController.listReceivedClaims);
router.get("/:id", claimController.getClaimById);
router.patch(
  "/:id/approve",
  validate(reviewClaimSchema),
  claimController.approveClaim
);
router.patch(
  "/:id/reject",
  validate(reviewClaimSchema),
  claimController.rejectClaim
);
router.patch("/:id/cancel", claimController.cancelClaim);

export const claimRoutes = router;
