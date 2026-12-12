import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { authService } from "@/services/auth.service";
import { ApiError } from "@/lib/api";

export function useAuth() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const session = useQuery({
    queryKey: ["auth", "me"],

    queryFn: async () => {
      try {
        return await authService.me();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null;
        }

        throw error;
      }
    },

    retry: false,
  });

  const login = useMutation({
    mutationFn: authService.login,

    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], user);
    },
  });

  const logout = useMutation({
    mutationFn: authService.logout,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.setQueryData(["auth", "me"], null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
      navigate("/login", { replace: true });
    },
  });

  return {
    user: session.data ?? null,
    isLoading: session.isPending,
    error: session.error,
    login,
    logout,
  };
}
