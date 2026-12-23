import http from "http";
import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { initializeSocket } from "./sockets";
import { logger } from "./utils/logger";

async function bootstrap() {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  initializeSocket(server);

  server.listen(env.PORT, () => {
    logger.info(
      `UniLost API server listening on http://localhost:${env.PORT}${env.API_PREFIX}`
    );
  });

  const shutdown = async (signal: string) => {
    logger.warn(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  logger.error("Failed to start UniLost backend server", error);
  process.exit(1);
});
