import { listPosts } from "./post.service.js";
import { getToday, getCurrentMonth } from "../utils/date.js";
import { calculatePriority } from "../utils/priority.js";
import { PRIORITY_RANK } from "../types/priority.d.js";
import { CLIENT_CONFIG } from "../config/constants.js";
import { postStatusEnum } from "../db/schema.js";

export async function getDashboard(month = getCurrentMonth()) {
  const today = getToday();
  const posts = await listPosts({ month });
  const enrichedPosts = posts.map((post) => ({
    ...post,

    priority: calculatePriority(post, today),

    waitingOn:
      post.status === "LIVE"
        ? null
        : post.status === "CLIENT_REVIEW"
          ? {
              type: "CLIENT",
              name: CLIENT_CONFIG.name,
            }
          : {
              type: "TEAM_MEMBER",
              name: post.owner.name,
            },
  }));

  const pending = enrichedPosts.filter((post) => post.status !== "LIVE");
  const published = enrichedPosts.filter((post) => post.status === "LIVE");
  const overdue = pending.filter(
    (post) =>
      post.priority.productionOverdue || post.priority.publicationOverdue,
  );
  const readyToPublish = pending.filter((post) => post.status === "APPROVED");
  const awaitingClient = pending.filter(
    (post) => post.status === "CLIENT_REVIEW",
  );
  const dueSoon = pending.filter(
    (post) =>
      !post.priority.productionOverdue &&
      !post.priority.publicationOverdue &&
      ["CRITICAL", "HIGH", "MEDIUM"].includes(post.priority.level),
  );

  const onTrack = pending.filter(
    (post) =>
      !post.priority.productionOverdue && !post.priority.publicationOverdue,
  );

  const prioritizedPosts = [...pending].sort((a, b) => {
    const rankDifference =
      PRIORITY_RANK[a.priority.level] - PRIORITY_RANK[b.priority.level];

    if (rankDifference !== 0) {
      return rankDifference;
    }

    return (a.priority.relevantDeadline ?? a.goLiveDate).localeCompare(
      b.priority.relevantDeadline ?? b.goLiveDate,
    );
  });

  const pipeline = postStatusEnum.enumValues.map((status) => ({
    status,
    count: enrichedPosts.filter((post) => post.status === status).length,
  }));

  const reels = enrichedPosts.filter((post) => post.type === "REEL");

  const statics = enrichedPosts.filter((post) => post.type === "STATIC");

  const totalTarget =
    CLIENT_CONFIG.monthlyTarget.reels + CLIENT_CONFIG.monthlyTarget.statics;

  return {
    client: CLIENT_CONFIG.name,

    month,
    today,

    summary: {
      total: enrichedPosts.length,
      pending: pending.length,
      published: published.length,
      overdue: overdue.length,
      dueSoon: dueSoon.length,
      onTrack: onTrack.length,
      readyToPublish: readyToPublish.length,
      awaitingClient: awaitingClient.length,
    },

    progress: {
      target: totalTarget,

      published: published.length,

      percentage: Math.round((published.length / totalTarget) * 100),

      reels: {
        target: CLIENT_CONFIG.monthlyTarget.reels,
        planned: reels.length,
        published: reels.filter((post) => post.status === "LIVE").length,
      },

      statics: {
        target: CLIENT_CONFIG.monthlyTarget.statics,
        planned: statics.length,
        published: statics.filter((post) => post.status === "LIVE").length,
      },
    },

    pipeline,

    actionItems: prioritizedPosts,

    readyToPublish: readyToPublish.sort((a, b) =>
      a.goLiveDate.localeCompare(b.goLiveDate),
    ),
  };
}
