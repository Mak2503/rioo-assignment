import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";
import { ApiError } from "../utils/api-error.js";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof URIError || (error instanceof Error && "type" in error && error.type === "entity.parse.failed")) {
    return res.status(400).json({ success: false, message: "Malformed request" });
  }

  if (error instanceof Error && "type" in error && error.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body too large" });
  }

  console.error("Request failed", error instanceof Error ? error.name : "Unknown error");

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
