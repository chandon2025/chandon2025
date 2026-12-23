import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().default("/api/v1"),
  CLIENT_URL: z.string().default("http://localhost:5173"),

  MONGODB_URI: z.string().default("mongodb://127.0.0.1:27017/unilost"),

  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default("dev_unilost_access_secret_key_change_in_prod_32c"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default("dev_unilost_refresh_secret_key_change_in_prod_32c"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),

  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  CLOUDINARY_FOLDER: z.string().default("unilost"),

  MAX_UPLOAD_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  MAX_UPLOAD_FILES: z.coerce.number().int().positive().max(10).default(5),

  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  EMAIL_FROM: z.string().default("UniLost <no-reply@unilost.local>"),

  MATCH_WEIGHT_CATEGORY: z.coerce.number().min(0).max(100).default(30),
  MATCH_WEIGHT_TITLE: z.coerce.number().min(0).max(100).default(25),
  MATCH_WEIGHT_DESCRIPTION: z.coerce.number().min(0).max(100).default(20),
  MATCH_WEIGHT_LOCATION: z.coerce.number().min(0).max(100).default(15),
  MATCH_WEIGHT_DATE: z.coerce.number().min(0).max(100).default(10),
  MATCH_MIN_SCORE: z.coerce.number().min(0).max(100).default(45),
  MATCH_MAX_DAYS_WINDOW: z.coerce.number().int().positive().default(90),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(120),
  AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(20),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

const configuredClientOrigins = env.CLIENT_URL.split(",").map((origin) =>
  origin.trim()
);

export function isAllowedClientOrigin(origin: string | undefined): boolean {
  if (!origin || configuredClientOrigins.includes(origin)) {
    return true;
  }

  return (
    env.NODE_ENV !== "production" &&
    /^https?:\/\/localhost(?::\d+)?$/.test(origin)
  );
}

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

export const isSmtpConfigured = Boolean(
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
);
