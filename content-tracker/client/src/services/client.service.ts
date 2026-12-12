import { api } from "@/lib/api";
import type { ClientView } from "@/types/client";

export const clientService = {
  view: (token: string, month: string, signal: AbortSignal) =>
    api<ClientView>(`/client/${encodeURIComponent(token)}?month=${month}`, {
      credentials: "omit",
      signal,
    }),

  shareLink: (month: string, signal: AbortSignal) =>
    api<{ url: string }>(`/client/share-link?month=${month}`, { signal }),
};
