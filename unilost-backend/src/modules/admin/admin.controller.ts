import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as adminService from "./admin.service";
import * as lostItemService from "../lost-items/lostItem.service";
import * as foundItemService from "../found-items/foundItem.service";

export const getAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const analytics = await adminService.getDashboardAnalytics();
  return sendSuccess(res, analytics, "Dashboard analytics retrieved");
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listUsers(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Users retrieved", HTTP_STATUS.OK, result.meta);
});

export const suspendUser = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = await adminService.setUserSuspension(
      req.user!.id,
      String(req.params.id),
      req.body.isSuspended,
      req.body.reason
    );
    return sendSuccess(
      res,
      { user },
      req.body.isSuspended ? "User suspended" : "User suspension lifted"
    );
  }
);

export const updateUserRole = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = await adminService.updateUserRole(
      req.user!.id,
      String(req.params.id),
      req.body.role
    );
    return sendSuccess(res, { user }, "User role updated");
  }
);

export const listLostItems = asyncHandler(async (req: Request, res: Response) => {
  const result = await lostItemService.listLostItems({
    ...(req.query as Record<string, unknown>),
    includeArchived: "true",
  });
  return sendSuccess(res, result.items, "All lost items retrieved", HTTP_STATUS.OK, result.meta);
});

export const listFoundItems = asyncHandler(async (req: Request, res: Response) => {
  const result = await foundItemService.listFoundItems({
    ...(req.query as Record<string, unknown>),
    includeArchived: "true",
  });
  return sendSuccess(res, result.items, "All found items retrieved", HTTP_STATUS.OK, result.meta);
});

export const deleteLostItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await adminService.moderateDeleteLostItem(req.user!.id, String(req.params.id));
    return sendSuccess(res, {}, "Lost item removed by admin");
  }
);

export const deleteFoundItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await adminService.moderateDeleteFoundItem(req.user!.id, String(req.params.id));
    return sendSuccess(res, {}, "Found item removed by admin");
  }
);

export const listClaims = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listAllClaims(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "All claims retrieved", HTTP_STATUS.OK, result.meta);
});

export const listActivityLogs = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listActivityLogs(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Activity logs retrieved", HTTP_STATUS.OK, result.meta);
});
