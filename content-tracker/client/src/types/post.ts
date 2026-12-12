export const POST_STATUSES = [
  "IDEA",
  "SCRIPT",
  "SHOOT",
  "EDIT",
  "CLIENT_REVIEW",
  "APPROVED",
  "LIVE",
] as const;

export const POST_TYPES = ["REEL", "STATIC"] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

export type PostType = (typeof POST_TYPES)[number];

export type PriorityLevel =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "NORMAL"
  | "COMPLETED";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email?: string;
}

export interface Post {
  id: string;
  title: string;
  description: string;
  type: PostType;
  status: PostStatus;
  ownerId: string;
  owner: TeamMember;
  month: string;
  dueDate: string;
  goLiveDate: string;
  approvedAt: string | null;
  liveAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Priority {
  level: PriorityLevel;
  reason: string;
  relevantDeadline: string | null;
  productionOverdue: boolean;
  publicationOverdue: boolean;
}

export interface DashboardPost extends Post {
  priority: Priority;

  waitingOn: {
    type: "CLIENT" | "TEAM_MEMBER";
    name: string;
  } | null;
}

export interface PostInput {
  title: string;
  description: string;
  type: PostType;
  status: PostStatus;
  ownerId: string;
  month: string;
  dueDate: string;
  goLiveDate: string;
}

export type PostEditableField = Exclude<keyof PostInput, "status">;

export interface PostActivityEvent {
  id: number;
  action: "CREATED" | "EDITED" | "STATUS_CHANGED" | "DELETED";
  editedFields: PostEditableField[];
  fromStatus: PostStatus | null;
  toStatus: PostStatus | null;
  occurredAt: string;
}

export interface PostFilters {
  month?: string;
  status?: PostStatus;
  type?: PostType;
  ownerId?: string;
  search?: string;
}
