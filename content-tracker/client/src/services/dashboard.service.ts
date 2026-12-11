import { api } from "@/lib/api";
import type { Dashboard } from "@/types/dashboard";

export const dashboardService = {
  get: (month: string) =>
    api<Dashboard>(
      `/dashboard?month=${encodeURIComponent(month)}`,
    ),
};