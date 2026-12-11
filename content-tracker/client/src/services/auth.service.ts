import { api } from "@/lib/api";

import type { User, LoginInput } from "@/types/auth";

export const authService = {
  login: (input: LoginInput) =>
    api<User>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  logout: () =>
    api<void>("/auth/logout", {
      method: "POST",
    }),

  me: () => api<User>("/auth/me"),
};
