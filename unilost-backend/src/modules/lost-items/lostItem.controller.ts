import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as lostItemService from "./lostItem.service";

export const createLostItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const item = await lostItemService.createLostItem(req.user!.id, req.body, files);
    return sendSuccess(res, { item }, "Lost item reported successfully", HTTP_STATUS.CREATED);
  }
);

export const listLostItems = asyncHandler(async (req: Request, res: Response) => {
  const result = await lostItemService.listLostItems(
    req.query as Record<string, unknown>
  );
  return sendSuccess(res, result.items, "Lost items retrieved", HTTP_STATUS.OK, result.meta);
});

export const listMyLostItems = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await lostItemService.listMyLostItems(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, result.items, "Your lost items retrieved", HTTP_STATUS.OK, result.meta);
  }
);

export const getLostItemById = asyncHandler(async (req: Request, res: Response) => {
  const item = await lostItemService.getLostItemById(String(req.params.id));
  return sendSuccess(res, { item }, "Lost item retrieved");
});

export const updateLostItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const item = await lostItemService.updateLostItem(
      String(req.params.id),
      req.user!,
      req.body,
      files
    );
    return sendSuccess(res, { item }, "Lost item updated successfully");
  }
);

export const deleteLostItemImage = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await lostItemService.deleteLostItemImage(
      String(req.params.id),
      req.user!,
      req.body.publicId
    );
    return sendSuccess(res, { item }, "Image removed from lost item");
  }
);

export const updateLostItemStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await lostItemService.updateLostItemStatus(
      String(req.params.id),
      req.user!,
      req.body.status
    );
    return sendSuccess(res, { item }, "Lost item status updated");
  }
);

export const archiveLostItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await lostItemService.archiveLostItem(
      String(req.params.id),
      req.user!,
      req.body.isArchived
    );
    return sendSuccess(
      res,
      { item },
      req.body.isArchived ? "Lost item archived" : "Lost item restored"
    );
  }
);

export const deleteLostItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await lostItemService.deleteLostItem(String(req.params.id), req.user!);
    return sendSuccess(res, {}, "Lost item deleted successfully");
  }
);
