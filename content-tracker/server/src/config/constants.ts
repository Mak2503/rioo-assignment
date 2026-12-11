export const POST_STATUSES = [
  "IDEA",
  "SCRIPT",
  "SHOOT",
  "EDIT",
  "CLIENT_REVIEW",
  "APPROVED",
  "LIVE",
] as const;

export const POST_TYPES = [
  "REEL",
  "STATIC",
] as const;

export type PostStatus =
  (typeof POST_STATUSES)[number];

export type PostType =
  (typeof POST_TYPES)[number];

export const CLIENT_CONFIG = {
  name: "Brand X",
  monthlyTarget: {
    reels: 4,
    statics: 4,
  },
};