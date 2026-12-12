import { z } from "zod";

import { env } from "../config/env.js";
import { postStatusEnum } from "../db/schema.js";

export const analyticsEventSchema = z.discriminatedUnion("name", [
  z.strictObject({ name: z.literal("dashboard_viewed") }),
  z.strictObject({ name: z.literal("client_view_opened") }),
  z.strictObject({
    name: z.literal("post_status_updated"),
    status: z.enum(postStatusEnum.enumValues),
    page: z.enum(["dashboard", "tracker"]),
  }),
]);

type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

export async function sendAnalyticsEvent(event: AnalyticsEvent, clientId: string, sessionId: number) {
  if (!env.GA4_MEASUREMENT_ID || !env.GA4_API_SECRET) return;

  const endpoint = new URL("https://www.google-analytics.com/mp/collect");
  endpoint.searchParams.set("measurement_id", env.GA4_MEASUREMENT_ID);
  endpoint.searchParams.set("api_secret", env.GA4_API_SECRET);

  const page = event.name === "post_status_updated" ? event.page
    : event.name === "client_view_opened" ? "client" : "dashboard";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(4_000),
      redirect: "error",
      body: JSON.stringify({
        client_id: clientId,
        consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
        events: [{
          name: event.name,
          params: {
            session_id: sessionId,
            engagement_time_msec: 1,
            page_location: new URL(`/${page}`, env.CLIENT_URL).href,
            ...(event.name === "post_status_updated" && { post_status: event.status }),
            ...(env.GA4_DEBUG === "true" && { debug_mode: 1 }),
          },
        }],
      }),
    });

    if (!response.ok) console.warn(`GA4 collection returned HTTP ${response.status}`);
    await response.body?.cancel().catch(() => {});
  } catch {
    console.warn("GA4 collection request failed");
  }
}
