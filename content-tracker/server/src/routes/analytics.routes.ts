import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";

import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { analyticsEventSchema, sendAnalyticsEvent } from "../services/analytics.service.js";
import { ApiError } from "../utils/api-error.js";
import { matchesSecret } from "../utils/secret.js";

const router = Router();
const payloadSchema = z.strictObject({
  event: analyticsEventSchema,
  clientId: z.uuid(),
  sessionId: z.number().int().positive(),
});

router.post("/events", rateLimit({ windowMs: 60_000, limit: 60 }), (req, res, next) => {
  const { event, clientId, sessionId } = payloadSchema.parse(req.body);
  const collect = async () => {
    await sendAnalyticsEvent(event, clientId, sessionId);
    res.status(202).json({ success: true, data: null });
  };

  if (event.name === "client_view_opened") {
    const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token || !matchesSecret(token, env.CLIENT_SHARE_TOKEN)) {
      throw new ApiError(404, "Client view not found");
    }

    return collect();
  }

  requireAuth(req, res, (error?: unknown) => {
    if (error) return next(error);
    void collect().catch(next);
  });
});

export default router;
