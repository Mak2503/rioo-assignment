import { and, eq, sql } from "drizzle-orm";

import { CLIENT_CONFIG } from "../config/constants.js";
import { env } from "../config/env.js";
import { db } from "../db/index.js";
import { automationLogs } from "../db/schema.js";
import { PRIORITY_RANK } from "../types/priority.js";
import { ApiError } from "../utils/api-error.js";
import { daysUntil, getToday } from "../utils/date.js";
import { calculatePriority } from "../utils/priority.js";
import { listUnpublishedPosts } from "./post.service.js";
import { sendSlackMessage, SlackDeliveryError } from "./slack.service.js";

const UNCERTAIN_DELIVERY = "Slack delivery uncertain. Confirm in Slack before retrying.";
const SECTION_LIMIT = 12;

async function buildReport(today: string) {
  const posts = (await listUnpublishedPosts()).map((post) => ({
    ...post,
    priority: calculatePriority(post, today),
  }));

  posts.sort((a, b) =>
    PRIORITY_RANK[a.priority.level] - PRIORITY_RANK[b.priority.level] ||
    (a.priority.relevantDeadline ?? a.goLiveDate).localeCompare(b.priority.relevantDeadline ?? b.goLiveDate),
  );

  const overdue = posts.filter(({ priority }) => priority.productionOverdue || priority.publicationOverdue);
  const dueToday = posts.filter((post) => post.status !== "APPROVED" && post.dueDate === today);
  const publishingSoon = posts.filter(({ goLiveDate }) => {
    const days = daysUntil(goLiveDate, today);
    return days >= 0 && days <= 3;
  });

  const sections = [
    { title: "Overdue", posts: overdue },
    { title: "Production due today", posts: dueToday },
    { title: "Go-live in the next three days (including today)", posts: publishingSoon },
    { title: "Awaiting client approval", posts: posts.filter(({ status }) => status === "CLIENT_REVIEW") },
    { title: "Approved and ready to publish", posts: posts.filter(({ status }) => status === "APPROVED") },
  ];

  const report = [`${CLIENT_CONFIG.name} — daily deadline report`, `${today} (${env.APP_TIMEZONE})`];

  for (const section of sections) {
    report.push("", `${section.title} (${section.posts.length})`);
    if (section.posts.length === 0) report.push("None");

    for (const post of section.posts.slice(0, SECTION_LIMIT)) {
      const title = post.title.replace(/\s+/g, " ");
      const owner = post.ownerName.replace(/\s+/g, " ");
      report.push(`• ${title} — ${owner} · Due ${post.dueDate} · Go-live ${post.goLiveDate}`);
    }

    if (section.posts.length > SECTION_LIMIT) {
      report.push(`… ${section.posts.length - SECTION_LIMIT} more`);
    }
  }

  report.push("", `Dashboard ${new URL("/dashboard", env.CLIENT_URL).href}`);
  return report.join("\n");
}

export async function sendDailyReport() {
  const webhook = env.SLACK_WEBHOOK_URL;
  if (!webhook) throw new ApiError(503, "Slack webhook is not configured");

  const today = getToday();
  const executionKey = `daily-report:${today}`;
  const [claim] = await db.insert(automationLogs)
    .values({ executionKey, status: "PENDING" })
    .onConflictDoUpdate({
      target: automationLogs.executionKey,
      set: { status: "PENDING", error: null, sentAt: null },
      setWhere: and(
        eq(automationLogs.status, "FAILED"),
        sql`${automationLogs.error} IS DISTINCT FROM ${UNCERTAIN_DELIVERY}`,
      ),
    })
    .returning({ id: automationLogs.id });

  if (!claim) {
    const [previous] = await db.select({ status: automationLogs.status })
      .from(automationLogs)
      .where(eq(automationLogs.executionKey, executionKey));

    if (previous?.status === "SENT") return { executionKey, status: "already_sent" } as const;
    throw new ApiError(409, "Daily report is in progress or requires delivery confirmation");
  }

  try {
    await sendSlackMessage(webhook, await buildReport(today));
  } catch (error) {
    const message = error instanceof SlackDeliveryError
      ? (error.uncertain ? UNCERTAIN_DELIVERY : error.message)
      : "Failed to build daily report";

    await db.update(automationLogs)
      .set({ status: "FAILED", error: message })
      .where(eq(automationLogs.id, claim.id));
    throw new ApiError(502, message);
  }

  // A database failure here leaves the claim pending for manual reconciliation.
  await db.update(automationLogs)
    .set({ status: "SENT", sentAt: new Date(), error: null })
    .where(eq(automationLogs.id, claim.id));

  return { executionKey, status: "sent" } as const;
}
