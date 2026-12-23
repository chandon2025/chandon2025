import type { Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as matchingService from "./matching.service";

export const listMatches = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await matchingService.listMatches(
      req.user!,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, result.items, "Matches retrieved", HTTP_STATUS.OK, result.meta);
  }
);

export const getWeights = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  return sendSuccess(
    res,
    { weights: matchingService.getConfiguredMatchWeights() },
    "Matching weights retrieved"
  );
});

export const runMatching = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await matchingService.runFullMatchingBatch(req.body?.minScore);
    return sendSuccess(res, result, "Matching run completed");
  }
);

export const updateMatchStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const match = await matchingService.updateMatchStatus(
      String(req.params.id),
      req.user!,
      req.body.status
    );
    return sendSuccess(res, { match }, "Match status updated");
  }
);
