import mongoose from "mongoose";

export function sanitizeString(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/on\w+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

export function sanitizeObject(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (typeof input === "string") return sanitizeString(input);
  if (Array.isArray(input)) return input.map(sanitizeObject);
  if (typeof input === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }
  return input;
}

export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

export function isTransactionUnsupportedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: number; message?: string };
  return (
    err.code === 20 ||
    (typeof err.message === "string" &&
      err.message.includes("Transaction numbers are only allowed on a replica set"))
  );
}
