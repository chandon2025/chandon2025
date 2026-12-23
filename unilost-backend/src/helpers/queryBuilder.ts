import type { SortOrder } from "mongoose";

export function parseSort(
  sortParam: unknown,
  allowedFields: string[],
  defaultSort: Record<string, SortOrder> = { createdAt: -1 }
): Record<string, SortOrder> {
  if (typeof sortParam !== "string" || !sortParam.trim()) {
    return defaultSort;
  }

  const raw = sortParam.trim();
  const desc = raw.startsWith("-");
  const field = desc ? raw.slice(1) : raw;

  if (!allowedFields.includes(field)) {
    return defaultSort;
  }

  return { [field]: desc ? -1 : 1 };
}
