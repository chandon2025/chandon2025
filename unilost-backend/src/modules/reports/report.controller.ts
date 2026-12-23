import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as reportService from "./report.service";

export const createReport = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const report = await reportService.createReport(req.user!.id, req.body);
    return sendSuccess(res, { report }, "Report submitted", HTTP_STATUS.CREATED);
  }
);

export const listReports = asyncHandler(async (req: Request, res: Response) => {
  const result = await reportService.listReports(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Reports retrieved", HTTP_STATUS.OK, result.meta);
});

export const updateReportStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const report = await reportService.updateReportStatus(
      String(req.params.id),
      req.user!.id,
      req.body.status,
      req.body.resolutionNote
    );
    return sendSuccess(res, { report }, "Report status updated");
  }
);
