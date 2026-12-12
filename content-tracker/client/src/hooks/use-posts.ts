import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLocation } from "react-router-dom";

import { trackEvent } from "@/lib/analytics";
import { postService } from "@/services/post.service";
import type { PostInput, PostFilters, PostStatus } from "@/types/post";

export function usePosts(filters: PostFilters) {
  return useQuery({
    queryKey: ["posts", filters],
    queryFn: () => postService.list(filters),
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: ["post", id],
    queryFn: () => postService.get(id),
  });
}

export function usePostActivity(id: string) {
  return useQuery({
    queryKey: ["post", id, "activity"],
    queryFn: ({ signal }) => postService.activity(id, signal),
  });
}

export function usePostMutations() {
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const page = pathname === "/dashboard" ? "dashboard" : "tracker";

  const invalidate = async (postId: string) => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["post", postId, "activity"],
      }),
    ]);
  };

  const create = useMutation({
    mutationFn: postService.create,

    onSuccess: async (post) => {
      queryClient.setQueryData(["post", post.id], post);
      await invalidate(post.id);
      toast.success("Post created");
    },

    onError: (error) => toast.error(error.message),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PostInput>; previousStatus: PostStatus }) =>
      postService.update(id, input),

    onSuccess: async (post, { previousStatus }) => {
      queryClient.setQueryData(["post", post.id], post);
      if (post.status !== previousStatus) trackEvent({ name: "post_status_updated", status: post.status, page });
      await invalidate(post.id);
      toast.success("Post updated");
    },

    onError: (error) => toast.error(error.message),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PostStatus }) =>
      postService.updateStatus(id, status),

    onSuccess: async (post) => {
      queryClient.setQueryData(["post", post.id], post);
      trackEvent({ name: "post_status_updated", status: post.status, page });
      await invalidate(post.id);
      toast.success("Status updated");
    },

    onError: (error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: postService.remove,

    onSuccess: async (_, id) => {
      await queryClient.invalidateQueries({ queryKey: ["post", id], exact: true });
      await invalidate(id);
      toast.success("Post deleted");
    },

    onError: (error) => toast.error(error.message),
  });

  return {
    create,
    update,
    updateStatus,
    remove,
  };
}
