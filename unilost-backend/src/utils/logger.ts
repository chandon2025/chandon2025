import { env } from "../config/env";

export const logger = {
  info(message: string, meta?: unknown) {
    if (env.NODE_ENV === "test") return;
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta ?? "");
  },
  warn(message: string, meta?: unknown) {
    if (env.NODE_ENV === "test") return;
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta ?? "");
  },
  error(message: string, meta?: unknown) {
    if (env.NODE_ENV === "test") return;
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, meta ?? "");
  },
};
