import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";

export function useDashboard(month: string) {
  return useQuery({
    queryKey: ["dashboard", month],

    queryFn: () => dashboardService.get(month),
  });
}
