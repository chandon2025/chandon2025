import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env, isAllowedClientOrigin } from "./config/env";
import { apiRateLimiter } from "./middlewares/rateLimiter";
import { sanitizeRequest } from "./middlewares/sanitize";
import { notFoundHandler } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";
import { sendSuccess } from "./utils/ApiResponse";

import { authRoutes } from "./modules/auth/auth.route";
import { userRoutes } from "./modules/users/user.route";
import { categoryRoutes } from "./modules/categories/category.route";
import { lostItemRoutes } from "./modules/lost-items/lostItem.route";
import { foundItemRoutes } from "./modules/found-items/foundItem.route";
import { matchingRoutes } from "./modules/matching/matching.route";
import { claimRoutes } from "./modules/claims/claim.route";
import { notificationRoutes } from "./modules/notifications/notification.route";
import { reportRoutes } from "./modules/reports/report.route";
import { adminRoutes } from "./modules/admin/admin.route";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  // Security headers
  app.use(helmet());

  // CORS configured for the standalone UniLost frontend
  app.use(
    cors({
      origin: (origin, callback) =>
        callback(null, isAllowedClientOrigin(origin)),
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // Rate limiting
  app.use(env.API_PREFIX, apiRateLimiter);

  // Body & cookie parsing
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());

  // NoSQL injection & basic XSS sanitization
  app.use(sanitizeRequest);

  // Health check
  app.get(`${env.API_PREFIX}/health`, (_req, res) => {
    return sendSuccess(
      res,
      {
        status: "ok",
        service: "unilost-backend",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
      },
      "UniLost API is running"
    );
  });

  // Feature routes under /api/v1/
  app.use(`${env.API_PREFIX}/auth`, authRoutes);
  app.use(`${env.API_PREFIX}/users`, userRoutes);
  app.use(`${env.API_PREFIX}/categories`, categoryRoutes);
  app.use(`${env.API_PREFIX}/lost-items`, lostItemRoutes);
  app.use(`${env.API_PREFIX}/found-items`, foundItemRoutes);
  app.use(`${env.API_PREFIX}/matching`, matchingRoutes);
  app.use(`${env.API_PREFIX}/claims`, claimRoutes);
  app.use(`${env.API_PREFIX}/notifications`, notificationRoutes);
  app.use(`${env.API_PREFIX}/reports`, reportRoutes);
  app.use(`${env.API_PREFIX}/admin`, adminRoutes);

  // 404 & centralized error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
