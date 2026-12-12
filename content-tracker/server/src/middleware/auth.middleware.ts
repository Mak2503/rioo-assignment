import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.access_token;

  if (!token) {
    return next(new ApiError(401, "Authentication required"));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "content-tracker",
      audience: "manager",
    });

    if (
      typeof payload === "string" ||
      payload.sub !== env.MANAGER_EMAIL ||
      payload.role !== "MANAGER"
    ) {
      throw new Error("Invalid session");
    }

    next();
  } catch {
    next(new ApiError(401, "Invalid or expired session"));
  }
}
