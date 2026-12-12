import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import clientRoutes from "./routes/client.routes.js";
import automationRoutes from "./routes/automation.routes.js";
import postRoutes from "./routes/post.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import teamMemberRoutes from "./routes/team-member.routes.js";
import { requireAuth } from "./middleware/auth.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { requireAppOrigin } from "./middleware/origin.middleware.js";

const app = express();

app.set("trust proxy", env.TRUST_PROXY_HOPS);
app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));

app.use(cookieParser());

app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Content Tracker API is running",
  });
});

app.use("/api/automation", automationRoutes);
app.use("/api", requireAppOrigin);

// Public authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/client", clientRoutes);
app.use("/api/analytics", analyticsRoutes);

// Protected manager routes
app.use("/api/posts", requireAuth, postRoutes);

app.use("/api/team-members", requireAuth, teamMemberRoutes);

app.use("/api/dashboard", requireAuth, dashboardRoutes);

function notFound(_req: express.Request, res: express.Response) {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

app.use("/api", notFound);

if (env.NODE_ENV === "production") {
  const clientDist = fileURLToPath(new URL("../../client/dist/", import.meta.url));

  app.use("/client", (_req, res, next) => {
    res.set({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" });
    next();
  });

  app.use(express.static(clientDist, { index: false }));
  app.get("/{*path}", (req, res, next) => {
    if (extname(req.path) || !req.accepts("html")) return next();

    res.sendFile(resolve(clientDist, "index.html"), { cacheControl: false });
  });
}

app.use(notFound);

// Always register error middleware last
app.use(errorMiddleware);

export default app;
