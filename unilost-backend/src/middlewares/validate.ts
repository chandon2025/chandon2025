import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject } from "zod";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";

export function validate(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      if (result.body !== undefined) req.body = result.body;
      if (result.query !== undefined) req.query = result.query;
      if (result.params !== undefined) req.params = result.params;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formatted = error.errors.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        }));
        next(ApiError.unprocessable("Validation failed", formatted));
        return;
      }
      next(error);
    }
  };
}
