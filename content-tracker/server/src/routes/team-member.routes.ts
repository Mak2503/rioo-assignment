import { Router } from "express";

import { listTeamMembers } from "../services/team-member.service.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const members = await listTeamMembers();

    res.json({
      success: true,
      data: members,
    });
  }),
);

export default router;
