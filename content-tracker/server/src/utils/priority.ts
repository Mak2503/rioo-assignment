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

  // Implement the priority conditions here
  // in the order defined below.

  return result(
    "NORMAL",
    "On track",
    isApproved ? post.goLiveDate : post.dueDate,
  );
}
