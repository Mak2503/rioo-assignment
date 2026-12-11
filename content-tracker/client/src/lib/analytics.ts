import { useEffect, useRef } from "react";

import { api } from "@/lib/api";
import type { PostStatus } from "@/types/post";

type Event =
  | { name: "dashboard_viewed" }
  | { name: "client_view_opened" }
  | { name: "post_status_updated"; status: PostStatus; page: "dashboard" | "tracker" };

let session: { clientId: string; sessionId: number } | undefined;

export function trackEvent(event: Event, shareToken?: string) {
  if (!globalThis.crypto?.randomUUID) return;

  session ??= { clientId: crypto.randomUUID(), sessionId: Math.floor(Date.now() / 1_000) };

  void api("/analytics/events", {
    method: "POST",
    credentials: shareToken ? "omit" : "include",
    headers: shareToken ? { Authorization: `Bearer ${shareToken}` } : undefined,
    body: JSON.stringify({ event, ...session }),
    keepalive: true,
  }).catch(() => {});
}

export function useTrackView(
  name: "dashboard_viewed" | "client_view_opened",
  ready: boolean,
  shareToken?: string,
) {
  const lastView = useRef<string | undefined>(undefined);

  useEffect(() => {
    const view = shareToken ?? name;
    if (!ready || lastView.current === view) return;

    lastView.current = view;
    trackEvent({ name }, shareToken);
  }, [name, ready, shareToken]);
}
