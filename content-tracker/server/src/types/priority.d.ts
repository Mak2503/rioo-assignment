import type { PostStatus } from "../db/schema.ts";

export type PriorityLevel =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "NORMAL"
  | "COMPLETED";

export interface PriorityInput {
  status: PostStatus;
  dueDate: string;
  goLiveDate: string;
}

export interface PriorityResult {
  level: PriorityLevel;
  reason: string;
  relevantDeadline: string | null;
  productionOverdue: boolean;
  publicationOverdue: boolean;
}

export const PRIORITY_RANK: Record<PriorityLevel, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  NORMAL: 3,
  COMPLETED: 4,
};
