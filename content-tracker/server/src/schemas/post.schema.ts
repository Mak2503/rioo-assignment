import { z } from "zod";

import { postStatusEnum, postTypeEnum } from "../db/schema.js";

export const idSchema = z.uuid();

export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

const postFields = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(2000),
  type: z.enum(postTypeEnum.enumValues),
  status: z.enum(postStatusEnum.enumValues),
  ownerId: z.uuid(),
  month: monthSchema,
  dueDate: z.iso.date(),
  goLiveDate: z.iso.date(),
});

export const createPostSchema = postFields
  .extend({
    description: postFields.shape.description.default(""),
    status: postFields.shape.status.default("IDEA"),
  })
  .refine((data) => data.dueDate <= data.goLiveDate, {
    message: "Due date must be before or equal to go-live date",
    path: ["dueDate"],
  });

export const updatePostSchema = postFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const updateStatusSchema = z.object({
  status: z.enum(postStatusEnum.enumValues),
});

export const listPostsSchema = z.object({
  month: monthSchema.optional(),
  type: z.enum(postTypeEnum.enumValues).optional(),
  status: z.enum(postStatusEnum.enumValues).optional(),
  ownerId: z.uuid().optional(),
  search: z.string().trim().max(150).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export type ListPostsInput = z.infer<typeof listPostsSchema>;
