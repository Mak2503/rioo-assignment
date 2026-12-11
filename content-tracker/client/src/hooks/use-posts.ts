import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { postService } from "@/services/post.service";
import type { PostInput, PostFilters, PostStatus } from "@/types/post";

export function usePosts(filters: PostFilters) {
  return useQuery({
    queryKey: ["posts", filters],
    queryFn: () => postService.list(filters),
  });
}

export function usePostMutations() {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      }),
    ]);
  };

  const create = useMutation({
    mutationFn: postService.create,

    onSuccess: async () => {
      await invalidate();
      toast.success("Post created");
    },

    onError: (error) => toast.error(error.message),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PostInput> }) =>
      postService.update(id, input),

    onSuccess: async () => {
      await invalidate();
      toast.success("Post updated");
    },

    onError: (error) => toast.error(error.message),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PostStatus }) =>
      postService.updateStatus(id, status),

    onSuccess: async () => {
      await invalidate();
      toast.success("Status updated");
    },

    onError: (error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: postService.remove,

    onSuccess: async () => {
      await invalidate();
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
