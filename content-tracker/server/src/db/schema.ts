import { sql } from "drizzle-orm";

import {
  pgTable,
  pgEnum,
  serial,
  uuid,
  varchar,
  text,
  date,
  timestamp,
  index,
  check,
} from "drizzle-orm/pg-core";

// Enums

export const postTypeEnum = pgEnum("post_type", [
  "REEL",
  "STATIC",
]);

export const postStatusEnum = pgEnum("post_status", [
  "IDEA",
  "SCRIPT",
  "SHOOT",
  "EDIT",
  "CLIENT_REVIEW",
  "APPROVED",
  "LIVE",
]);

export const automationStatusEnum = pgEnum(
  "automation_status",
  ["PENDING", "SENT", "FAILED"],
);

export const postActivityActionEnum = pgEnum("post_activity_action", [
  "CREATED",
  "EDITED",
  "STATUS_CHANGED",
  "DELETED",
]);

// Common timestamps

const timestamps = () => ({
  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

// Team members

export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 })
    .notNull()
    .unique(),
  role: varchar("role", { length: 100 }).notNull(),
  ...timestamps(),
});

// Posts

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 150 }).notNull(),
    description: text("description").default("").notNull(),
    type: postTypeEnum("type").notNull(),
    status: postStatusEnum("status")
      .default("IDEA")
      .notNull(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => teamMembers.id, {
        onDelete: "restrict",
      }),
    month: varchar("month", { length: 7 }).notNull(),
    dueDate: date("due_date", {
      mode: "string",
    }).notNull(),
    goLiveDate: date("go_live_date", {
      mode: "string",
    }).notNull(),
    approvedAt: timestamp("approved_at", {
      withTimezone: true,
    }),
    liveAt: timestamp("live_at", {
      withTimezone: true,
    }),
    ...timestamps(),
  },
  (table) => [
    index("posts_month_status_idx").on(
      table.month,
      table.status,
    ),
    index("posts_status_due_date_idx").on(
      table.status,
      table.dueDate,
    ),
    index("posts_status_go_live_date_idx").on(
      table.status,
      table.goLiveDate,
    ),
    index("posts_owner_idx").on(table.ownerId),
    check(
      "valid_post_dates",
      sql`${table.dueDate} <= ${table.goLiveDate}`,
    ),
    check(
      "valid_post_month",
      sql`${table.month} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
    ),
  ],
);

// Post activity keeps its post ID after the original post is deleted.

export const postActivity = pgTable(
  "post_activity",
  {
    id: serial("id").primaryKey(),
    postId: uuid("post_id").notNull(),
    action: postActivityActionEnum("action").notNull(),
    editedFields: text("edited_fields").array().default(sql`ARRAY[]::text[]`).notNull(),
    fromStatus: postStatusEnum("from_status"),
    toStatus: postStatusEnum("to_status"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    index("post_activity_post_order_idx").on(table.postId, table.occurredAt.desc(), table.id.desc()),
  ],
);

// Automation logs

export const automationLogs = pgTable("automation_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  executionKey: varchar("execution_key", {
    length: 150,
  })
    .notNull()
    .unique(),
  status: automationStatusEnum("status")
    .default("PENDING")
    .notNull(),
  sentAt: timestamp("sent_at", {
    withTimezone: true,
  }),
  error: text("error"),
  ...timestamps(),
});

// Inferred TypeScript types

export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;

export type TeamMember = typeof teamMembers.$inferSelect;
export type NewTeamMember = typeof teamMembers.$inferInsert;

export type AutomationLog = typeof automationLogs.$inferSelect;

export type PostStatus = (typeof postStatusEnum.enumValues)[number];

export type PostType = (typeof postTypeEnum.enumValues)[number];
