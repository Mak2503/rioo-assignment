import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/lib/api";
import { clientService } from "@/services/client.service";

export function useClientView(token: string, month: string) {
  return useQuery({
    queryKey: ["client-view", token, month],
    queryFn: ({ signal }) => clientService.view(token, month, signal),
    retry: (count, error) => count < 1 && (!(error instanceof ApiError) || error.status >= 500),
  });
}
