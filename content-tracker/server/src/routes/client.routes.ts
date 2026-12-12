import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";

import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { monthSchema } from "../schemas/post.schema.js";
import { getClientShareLink, getClientView } from "../services/client.service.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { matchesSecret } from "../utils/secret.js";

const router = Router();
const monthQuery = z.object({ month: monthSchema.optional() });

router.get("/share-link", requireAuth, (req, res) => {
  const { month } = monthQuery.parse(req.query);
  res.json({ success: true, data: { url: getClientShareLink(month) } });
});

router.get(
  "/:token",
  rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Try again in a minute." },
  }),
  asyncHandler(async (req, res) => {
    const { token } = req.params;
    if (typeof token !== "string" || !matchesSecret(token, env.CLIENT_SHARE_TOKEN)) {
      throw new ApiError(404, "Client view not found");
    }

    const { month } = monthQuery.parse(req.query);
    res.json({ success: true, data: await getClientView(month) });
  }),
);

export default router;
