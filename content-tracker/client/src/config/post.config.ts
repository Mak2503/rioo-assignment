import { POST_STATUSES, type PostStatus, type PriorityLevel } from "@/types/post";

export const STATUS_CONFIG: Record<
  PostStatus,
  { label: string; className: string }
> = {
  IDEA: {
    label: "Idea",
    className: "bg-slate-100 text-slate-700",
  },

  SCRIPT: {
    label: "Script",
    className: "bg-blue-50 text-blue-700",
  },

  SHOOT: {
    label: "Shoot",
    className: "bg-indigo-50 text-indigo-700",
  },

  EDIT: {
    label: "Edit",
    className: "bg-orange-50 text-orange-700",
  },

  CLIENT_REVIEW: {
    label: "Client review",
    className: "bg-violet-50 text-violet-700",
  },

  APPROVED: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700",
  },

  LIVE: {
    label: "Live",
    className: "bg-green-100 text-green-800",
  },
};

export const POST_STATUS_OPTIONS = POST_STATUSES.map((value) => ({
  value,
  label: STATUS_CONFIG[value].label,
}));

export const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { label: string; className: string }
> = {
  CRITICAL: {
    label: "Critical",
    className: "bg-red-100 text-red-700",
  },

  HIGH: {
    label: "High",
    className: "bg-orange-100 text-orange-700",
  },

  MEDIUM: {
    label: "Medium",
    className: "bg-amber-100 text-amber-800",
  },

  NORMAL: {
    label: "On track",
    className: "bg-slate-100 text-slate-700",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
  },
};
