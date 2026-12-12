import { Router } from "express";

import {
  createPostSchema,
  updatePostSchema,
  updateStatusSchema,
  listPostsSchema,
  idSchema,
} from "../schemas/post.schema.js";
import {
  listPosts,
  getPostById,
  listPostActivity,
  createPost,
  updatePost,
  updatePostStatus,
  deletePost,
} from "../services/post.service.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filters = listPostsSchema.parse(req.query);

    const data = await listPosts(filters);

    res.json({ success: true, data });
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const data = await getPostById(id);

    res.json({ success: true, data });
  }),
);

router.get(
  "/:id/activity",
  asyncHandler(async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const data = await listPostActivity(id);

    res.json({ success: true, data });
  }),
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createPostSchema.parse(req.body);

    const data = await createPost(input);

    res.status(201).json({
      success: true,
      data,
    });
  }),
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const input = updatePostSchema.parse(req.body);

    const data = await updatePost(id, input);

    res.json({ success: true, data });
  }),
);

router.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const { status } = updateStatusSchema.parse(req.body);

    const data = await updatePostStatus(id, status);

    res.json({ success: true, data });
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    await deletePost(id);

    res.json({
      success: true,
      message: "Post deleted successfully",
    });
  }),
);

export default router;
