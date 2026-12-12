import { Router } from "express";
import { z } from "zod";

import { getDashboard } from "../services/dashboard.service.js";
import { monthSchema } from "../schemas/post.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

const querySchema = z.object({
  month: monthSchema.optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { month } = querySchema.parse(req.query);

    const data = await getDashboard(month);

    res.json({
      success: true,
      data,
    });
  }),
);

export default router;
