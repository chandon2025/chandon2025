import type { NextFunction, Request, Response } from "express";
import { sanitizeObject } from "../utils/sanitize";

export function sanitizeRequest(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = sanitizeObject(req.query) as Request["query"];
  }
  if (req.params && typeof req.params === "object") {
    req.params = sanitizeObject(req.params) as Request["params"];
  }
  next();
}
