import type {
  PriorityInput,
  PriorityResult,
  PriorityLevel,
} from "../types/priority.js";
import { daysUntil } from "./date.js";

export function calculatePriority(
  post: PriorityInput,
  today: string,
): PriorityResult {
  const isLive = post.status === "LIVE";
  const isApproved = post.status === "APPROVED";
  const daysToDue = daysUntil(post.dueDate, today);
  const daysToLive = daysUntil(post.goLiveDate, today);
  const productionOverdue = !isLive && !isApproved && daysToDue < 0;
  const publicationOverdue = !isLive && daysToLive < 0;

  const result = (
    level: PriorityLevel,
    reason: string,
    relevantDeadline: string | null,
  ): PriorityResult => ({
    level,
    reason,
    relevantDeadline,
    productionOverdue,
    publicationOverdue,
  });

  if (isLive) return result("COMPLETED", "Published", null);
  if (publicationOverdue) {
    return result("CRITICAL", "Go-live date missed", post.goLiveDate);
  }
  if (!isApproved && daysToLive === 0) {
    return result("CRITICAL", "Publishing today without approval", post.goLiveDate);
  }
  if (productionOverdue) {
    return result("HIGH", "Production deadline missed", post.dueDate);
  }
  if (isApproved && daysToLive === 0) {
    return result("HIGH", "Ready to publish today", post.goLiveDate);
  }
  if (!isApproved && daysToDue === 0) {
    return result("HIGH", "Production due today", post.dueDate);
  }
  if (!isApproved && daysToLive <= 2) {
    return result("HIGH", "Publishing within two days without approval", post.goLiveDate);
  }
  if (!isApproved && daysToDue <= 3) {
    return result("MEDIUM", "Production due within three days", post.dueDate);
  }
  if (isApproved && daysToLive <= 3) {
    return result("MEDIUM", "Ready to publish within three days", post.goLiveDate);
  }

  return result(
    "NORMAL",
    "On track",
    isApproved ? post.goLiveDate : post.dueDate,
  );
}
