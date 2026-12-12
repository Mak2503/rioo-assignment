import { api } from "@/lib/api";

import type { Post, PostActivityEvent, PostInput, PostFilters, PostStatus } from "@/types/post";

export const postService = {
  list: (filters: PostFilters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    return api<Post[]>(`/posts?${params.toString()}`);
  },

  get: (id: string) => api<Post>(`/posts/${encodeURIComponent(id)}`),

  activity: (id: string, signal: AbortSignal) =>
    api<PostActivityEvent[]>(`/posts/${encodeURIComponent(id)}/activity`, { signal }),

  create: (input: PostInput) =>
    api<Post>("/posts", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  update: (id: string, input: Partial<PostInput>) =>
    api<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  updateStatus: (id: string, status: PostStatus) =>
    api<Post>(`/posts/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  remove: (id: string) =>
    api<void>(`/posts/${id}`, {
      method: "DELETE",
    }),
};
