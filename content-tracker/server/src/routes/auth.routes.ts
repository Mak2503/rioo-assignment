import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";

import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";

const router = Router();

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(72),
});

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const validPassword = await bcrypt.compare(
      password,
      env.MANAGER_PASSWORD_HASH,
    );

    if (
      email.toLowerCase() !== env.MANAGER_EMAIL.toLowerCase() ||
      !validPassword
    ) {
      throw new ApiError(401, "Invalid credentials");
    }

    const token = jwt.sign(
      {
        role: "MANAGER",
      },
      env.JWT_SECRET,
      {
        subject: env.MANAGER_EMAIL,
        algorithm: "HS256",
        issuer: "content-tracker",
        audience: "manager",
        expiresIn: "1d",
      },
    );

    res.cookie("access_token", token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        email: env.MANAGER_EMAIL,
        role: "MANAGER",
      },
    });
  }),
);

router.get("/me", requireAuth, (_req, res) => {
  res.json({
    success: true,
    data: {
      email: env.MANAGER_EMAIL,
      role: "MANAGER",
    },
  });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("access_token", cookieOptions);

  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

export default router;
