import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../types";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as foundItemService from "./foundItem.service";

export const createFoundItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const item = await foundItemService.createFoundItem(req.user!.id, req.body, files);
    return sendSuccess(res, { item }, "Found item reported successfully", HTTP_STATUS.CREATED);
  }
);

export const listFoundItems = asyncHandler(async (req: Request, res: Response) => {
  const result = await foundItemService.listFoundItems(
    req.query as Record<string, unknown>
  );
  return sendSuccess(res, result.items, "Found items retrieved", HTTP_STATUS.OK, result.meta);
});

export const listMyFoundItems = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await foundItemService.listMyFoundItems(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, result.items, "Your found items retrieved", HTTP_STATUS.OK, result.meta);
  }
);

export const getFoundItemById = asyncHandler(async (req: Request, res: Response) => {
  const item = await foundItemService.getFoundItemById(String(req.params.id));
  return sendSuccess(res, { item }, "Found item retrieved");
});

export const updateFoundItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const item = await foundItemService.updateFoundItem(
      String(req.params.id),
      req.user!,
      req.body,
      files
    );
    return sendSuccess(res, { item }, "Found item updated successfully");
  }
);

export const deleteFoundItemImage = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await foundItemService.deleteFoundItemImage(
      String(req.params.id),
      req.user!,
      req.body.publicId
    );
    return sendSuccess(res, { item }, "Image removed from found item");
  }
);

export const updateFoundItemStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await foundItemService.updateFoundItemStatus(
      String(req.params.id),
      req.user!,
      req.body.status
    );
    return sendSuccess(res, { item }, "Found item status updated");
  }
);

export const archiveFoundItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await foundItemService.archiveFoundItem(
      String(req.params.id),
      req.user!,
      req.body.isArchived
    );
    return sendSuccess(
      res,
      { item },
      req.body.isArchived ? "Found item archived" : "Found item restored"
    );
  }
);

export const deleteFoundItem = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await foundItemService.deleteFoundItem(String(req.params.id), req.user!);
    return sendSuccess(res, {}, "Found item deleted successfully");
  }
);
