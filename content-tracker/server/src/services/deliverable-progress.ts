import { CLIENT_CONFIG } from "../config/constants.js";
import type { Post } from "../db/schema.js";

export function getDeliverableProgress(posts: Pick<Post, "type" | "status">[]) {
  const reels = { target: CLIENT_CONFIG.monthlyTarget.reels, planned: 0, published: 0 };
  const statics = { target: CLIENT_CONFIG.monthlyTarget.statics, planned: 0, published: 0 };

  for (const post of posts) {
    const progress = post.type === "REEL" ? reels : statics;
    progress.planned += 1;
    if (post.status === "LIVE") progress.published += 1;
  }

  const target = reels.target + statics.target;
  const published = reels.published + statics.published;

  return { target, published, percentage: Math.round((published / target) * 100), reels, statics };
}
