import { and, eq, ilike, asc, desc, ne, type SQL } from "drizzle-orm";

import { db } from "../db/index.js";
import { postActivity, posts, teamMembers, type PostStatus } from "../db/schema.js";
import type {
  CreatePostInput,
  UpdatePostInput,
  ListPostsInput,
} from "../schemas/post.schema.js";
import { ApiError } from "../utils/api-error.js";

const postSelection = {
  id: posts.id,
  title: posts.title,
  description: posts.description,
  type: posts.type,
  status: posts.status,
  ownerId: posts.ownerId,
  month: posts.month,
  dueDate: posts.dueDate,
  goLiveDate: posts.goLiveDate,
  approvedAt: posts.approvedAt,
  liveAt: posts.liveAt,
  createdAt: posts.createdAt,
  updatedAt: posts.updatedAt,

  owner: {
    id: teamMembers.id,
    name: teamMembers.name,
    role: teamMembers.role,
  },
};

async function validateOwner(ownerId: string) {
  const [owner] = await db
    .select({ id: teamMembers.id })
    .from(teamMembers)
    .where(eq(teamMembers.id, ownerId))
    .limit(1);

  if (!owner) {
    throw new ApiError(400, "Invalid post owner");
  }
}

export async function listPosts(filters: ListPostsInput = {}) {
  const conditions: SQL[] = [];

  if (filters.month) {
    conditions.push(eq(posts.month, filters.month));
  }

  if (filters.type) {
    conditions.push(eq(posts.type, filters.type));
  }

  if (filters.status) {
    conditions.push(eq(posts.status, filters.status));
  }

  if (filters.ownerId) {
    conditions.push(eq(posts.ownerId, filters.ownerId));
  }

  if (filters.search) {
    conditions.push(ilike(posts.title, `%${filters.search}%`));
  }

  return db
    .select(postSelection)
    .from(posts)
    .innerJoin(teamMembers, eq(posts.ownerId, teamMembers.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(posts.goLiveDate), asc(posts.dueDate), asc(posts.id));
}

export async function getPostById(id: string) {
  const [post] = await db
    .select(postSelection)
    .from(posts)
    .innerJoin(teamMembers, eq(posts.ownerId, teamMembers.id))
    .where(eq(posts.id, id))
    .limit(1);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  return post;
}

export function listPostActivity(postId: string) {
  return db
    .select({
      id: postActivity.id,
      action: postActivity.action,
      editedFields: postActivity.editedFields,
      fromStatus: postActivity.fromStatus,
      toStatus: postActivity.toStatus,
      occurredAt: postActivity.occurredAt,
    })
    .from(postActivity)
    .where(eq(postActivity.postId, postId))
    .orderBy(desc(postActivity.occurredAt), desc(postActivity.id));
}

export function listUnpublishedPosts() {
  return db
    .select({
      title: posts.title,
      status: posts.status,
      dueDate: posts.dueDate,
      goLiveDate: posts.goLiveDate,
      ownerName: teamMembers.name,
    })
    .from(posts)
    .innerJoin(teamMembers, eq(posts.ownerId, teamMembers.id))
    .where(ne(posts.status, "LIVE"))
    .orderBy(asc(posts.goLiveDate), asc(posts.dueDate), asc(posts.id));
}

export async function createPost(input: CreatePostInput) {
  await validateOwner(input.ownerId);

  const now = new Date();

  const [post] = await db
    .insert(posts)
    .values({
      ...input,

      approvedAt:
        input.status === "APPROVED" || input.status === "LIVE" ? now : null,

      liveAt: input.status === "LIVE" ? now : null,
    })
    .returning({ id: posts.id });

  return getPostById(post.id);
}

export async function updatePost(id: string, input: UpdatePostInput) {
  const existing = await getPostById(id);

  if (input.ownerId && input.ownerId !== existing.ownerId) {
    await validateOwner(input.ownerId);
  }

  const dueDate = input.dueDate ?? existing.dueDate;

  const goLiveDate = input.goLiveDate ?? existing.goLiveDate;

  if (dueDate > goLiveDate) {
    throw new ApiError(400, "Due date must be before or equal to go-live date");
  }

  const status = input.status ?? existing.status;

  const now = new Date();

  const approvedAt =
    status === "APPROVED" || status === "LIVE"
      ? (existing.approvedAt ?? now)
      : null;

  const liveAt = status === "LIVE" ? (existing.liveAt ?? now) : null;

  await db
    .update(posts)
    .set({
      ...input,
      approvedAt,
      liveAt,
      updatedAt: now,
    })
    .where(eq(posts.id, id));

  return getPostById(id);
}

export async function updatePostStatus(id: string, status: PostStatus) {
  return updatePost(id, { status });
}

export async function deletePost(id: string) {
  const [deleted] = await db
    .delete(posts)
    .where(eq(posts.id, id))
    .returning({ id: posts.id });

  if (!deleted) {
    throw new ApiError(404, "Post not found");
  }

  return deleted;
}

export type PostWithOwner = Awaited<ReturnType<typeof getPostById>>;
