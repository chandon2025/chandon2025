import type { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { isAllowedClientOrigin } from "../config/env";
import { verifyAccessToken } from "../utils/jwt";
import { logger } from "../utils/logger";

let ioInstance: SocketIOServer | null = null;

export function initializeSocket(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: (origin, callback) =>
        callback(null, isAllowedClientOrigin(origin)),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const authHeader = socket.handshake.headers.authorization;
      const token =
        (socket.handshake.auth?.token as string | undefined) ||
        (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined);

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = verifyAccessToken(token);
      if (decoded.tokenType !== "access") {
        return next(new Error("Invalid access token"));
      }

      socket.data.userId = decoded.userId;
      socket.data.role = decoded.role;
      next();
    } catch {
      next(new Error("Unauthorized socket connection"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info(`Socket connected for user:${userId}`);
    }

    socket.on("disconnect", () => {
      logger.info(`Socket disconnected for user:${userId}`);
    });
  });

  ioInstance = io;
  return io;
}

export function emitToUser(userId: string, event: string, payload: unknown): void {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}

export function getIO(): SocketIOServer | null {
  return ioInstance;
}
