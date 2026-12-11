import { Router } from "express";

import { env } from "../config/env.js";
import { sendDailyReport } from "../services/automation.service.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { matchesSecret } from "../utils/secret.js";

const router = Router();

router.post("/daily-report", asyncHandler(async (req, res) => {
  const bearer = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!bearer || !matchesSecret(bearer, env.AUTOMATION_SECRET)) {
    throw new ApiError(401, "Invalid automation credentials");
  }

  res.json({ success: true, data: await sendDailyReport() });
}));

export default router;
