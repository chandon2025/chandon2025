import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app";

describe("development CORS origins", () => {
  it.each(["http://localhost:5173", "http://localhost:5174"])(
    "allows the frontend at %s",
    async (origin) => {
      const response = await request(createApp())
        .options("/api/v1/health")
        .set("Origin", origin)
        .set("Access-Control-Request-Method", "GET");

      expect(response.status).toBe(204);
      expect(response.headers["access-control-allow-origin"]).toBe(origin);
    }
  );
});
