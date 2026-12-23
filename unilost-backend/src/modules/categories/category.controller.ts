import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../constants";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/ApiResponse";
import * as categoryService from "./category.service";

export const getCategories = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = req.query.includeInactive === "true";
  const categories = await categoryService.listCategories(includeInactive);
  return sendSuccess(res, { categories }, "Categories retrieved");
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.createCategory(req.body);
  return sendSuccess(res, { category }, "Category created", HTTP_STATUS.CREATED);
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.updateCategory(String(req.params.id), req.body);
  return sendSuccess(res, { category }, "Category updated");
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await categoryService.deleteCategory(String(req.params.id));
  return sendSuccess(res, {}, "Category deleted");
});
