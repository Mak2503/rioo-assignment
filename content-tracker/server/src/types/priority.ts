import type {
  PostStatus,
} from "../config/constants.js";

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
  nextAction: string;
  relevantDeadline: string | null;
}