import type { Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as claimService from "./claim.service";

export const createClaim = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const claim = await claimService.createClaim(req.user!, req.body, files);
    return sendSuccess(res, { claim }, "Claim submitted successfully", HTTP_STATUS.CREATED);
  }
);

export const listMyClaims = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await claimService.listMyClaims(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, result.items, "Your claims retrieved", HTTP_STATUS.OK, result.meta);
  }
);

export const listReceivedClaims = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await claimService.listReceivedClaims(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(
      res,
      result.items,
      "Received claims retrieved",
      HTTP_STATUS.OK,
      result.meta
    );
  }
);

export const getClaimById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const claim = await claimService.getClaimById(String(req.params.id), req.user!);
    return sendSuccess(res, { claim }, "Claim retrieved");
  }
);

export const approveClaim = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const claim = await claimService.approveClaim(
      String(req.params.id),
      req.user!,
      req.body?.reviewNote
    );
    return sendSuccess(res, { claim }, "Claim approved successfully");
  }
);

export const rejectClaim = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const claim = await claimService.rejectClaim(
      String(req.params.id),
      req.user!,
      req.body?.reviewNote
    );
    return sendSuccess(res, { claim }, "Claim rejected");
  }
);

export const cancelClaim = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const claim = await claimService.cancelClaim(String(req.params.id), req.user!);
    return sendSuccess(res, { claim }, "Claim cancelled");
  }
);
