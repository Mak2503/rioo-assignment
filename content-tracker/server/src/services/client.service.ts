import { asc, eq } from "drizzle-orm";

import { CLIENT_CONFIG } from "../config/constants.js";
import { env } from "../config/env.js";
import { db } from "../db/index.js";
import { posts } from "../db/schema.js";
import { getCurrentMonth } from "../utils/date.js";
import { getDeliverableProgress } from "./deliverable-progress.js";

export function getClientShareLink(month?: string) {
  const url = new URL(`/client/${encodeURIComponent(env.CLIENT_SHARE_TOKEN)}`, env.CLIENT_URL);
  if (month) url.searchParams.set("month", month);
  return url.href;
}

export async function getClientView(month = getCurrentMonth()) {
  const schedule = await db
    .select({
      title: posts.title,
      type: posts.type,
      status: posts.status,
      goLiveDate: posts.goLiveDate,
    })
    .from(posts)
    .where(eq(posts.month, month))
    .orderBy(asc(posts.goLiveDate), asc(posts.title), asc(posts.id));

  return {
    client: CLIENT_CONFIG.name,
    month,
    progress: getDeliverableProgress(schedule),
    schedule,
  };
}
