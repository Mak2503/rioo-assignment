import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import teamMemberRoutes from "./routes/team-member.routes.js";
import { requireAuth } from "./middleware/auth.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));

app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Content Tracker API is running",
  });
});

// Public authentication routes
app.use("/api/auth", authRoutes);

// Protected manager routes
app.use("/api/posts", requireAuth, postRoutes);

app.use("/api/team-members", requireAuth, teamMemberRoutes);

app.use("/api/dashboard", requireAuth, dashboardRoutes);

// Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Always register error middleware last
app.use(errorMiddleware);

export default app;
