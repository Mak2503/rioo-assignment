import { z } from "zod";
import { POST_TYPES, POST_STATUSES } from "@/types/post";

export const postFormSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(150),
    description: z.string().max(2000),
    type: z.enum(POST_TYPES),
    status: z.enum(POST_STATUSES),
    ownerId: z.uuid("Select an owner"),
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    dueDate: z.iso.date("Select a valid due date"),
    goLiveDate: z.iso.date("Select a valid go-live date"),
  })
  .refine((data) => data.dueDate <= data.goLiveDate, {
    message: "Due date cannot be after go-live date",
    path: ["dueDate"],
  });

export type PostFormValues = z.infer<typeof postFormSchema>;
