CREATE TYPE "public"."automation_status" AS ENUM('PENDING', 'SENT', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."post_status" AS ENUM('IDEA', 'SCRIPT', 'SHOOT', 'EDIT', 'CLIENT_REVIEW', 'APPROVED', 'LIVE');--> statement-breakpoint
CREATE TYPE "public"."post_type" AS ENUM('REEL', 'STATIC');--> statement-breakpoint
CREATE TABLE "automation_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"execution_key" varchar(150) NOT NULL,
	"status" "automation_status" DEFAULT 'PENDING' NOT NULL,
	"sent_at" timestamp with time zone,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "automation_logs_execution_key_unique" UNIQUE("execution_key")
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(150) NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"type" "post_type" NOT NULL,
	"status" "post_status" DEFAULT 'IDEA' NOT NULL,
	"owner_id" uuid NOT NULL,
	"month" varchar(7) NOT NULL,
	"due_date" date NOT NULL,
	"go_live_date" date NOT NULL,
	"approved_at" timestamp with time zone,
	"live_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "valid_post_dates" CHECK ("posts"."due_date" <= "posts"."go_live_date"),
	CONSTRAINT "valid_post_month" CHECK ("posts"."month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$')
);
--> statement-breakpoint
CREATE TABLE "team_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"role" varchar(100) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_members_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_owner_id_team_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."team_members"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "posts_month_status_idx" ON "posts" USING btree ("month","status");--> statement-breakpoint
CREATE INDEX "posts_status_due_date_idx" ON "posts" USING btree ("status","due_date");--> statement-breakpoint
CREATE INDEX "posts_status_go_live_date_idx" ON "posts" USING btree ("status","go_live_date");--> statement-breakpoint
CREATE INDEX "posts_owner_idx" ON "posts" USING btree ("owner_id");