import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../utils/logger";

export async function connectDatabase(uri: string = env.MONGODB_URI): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);

  mongoose.connection.on("error", (err) => {
    logger.error("MongoDB connection error", err);
  });

  mongoose.connection.on("disconnected", () => {
    if (env.NODE_ENV !== "test") {
      logger.warn("MongoDB disconnected");
    }
  });

  const conn = await mongoose.connect(uri, {
    autoIndex: env.NODE_ENV !== "production",
  });

  if (env.NODE_ENV !== "test") {
    logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }

  return conn;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
