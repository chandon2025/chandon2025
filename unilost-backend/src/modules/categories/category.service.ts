import { CategoryModel } from "./category.model";
import { ApiError } from "../../utils/ApiError";
import { isValidObjectId } from "../../utils/sanitize";

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function listCategories(includeInactive = false) {
  const filter = includeInactive ? {} : { isActive: true };
  return CategoryModel.find(filter).sort({ name: 1 });
}

export async function createCategory(payload: {
  name: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
}) {
  const slug = toSlug(payload.name);
  const exists = await CategoryModel.findOne({ $or: [{ name: payload.name }, { slug }] });
  if (exists) {
    throw ApiError.conflict("Category already exists");
  }
  return CategoryModel.create({ ...payload, slug });
}

export async function updateCategory(
  id: string,
  payload: Partial<{ name: string; description: string; icon: string; isActive: boolean }>
) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid category ID");
  const updateData: Record<string, unknown> = { ...payload };
  if (payload.name) {
    updateData.slug = toSlug(payload.name);
  }
  const updated = await CategoryModel.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.notFound("Category not found");
  return updated;
}

export async function deleteCategory(id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest("Invalid category ID");
  const deleted = await CategoryModel.findByIdAndDelete(id);
  if (!deleted) throw ApiError.notFound("Category not found");
  return deleted;
}
