import type { Request, Response, NextFunction } from "express";

import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export function requireAppOrigin(req: Request, _res: Response, next: NextFunction) {
  if (env.NODE_ENV === "production" && !safeMethods.has(req.method) && req.get("Origin") !== env.CLIENT_URL) {
    return next(new ApiError(403, "Request origin is not allowed"));
  }

  next();
}
