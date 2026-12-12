CREATE TYPE "public"."post_activity_action" AS ENUM('CREATED', 'EDITED', 'STATUS_CHANGED', 'DELETED');--> statement-breakpoint
CREATE TABLE "post_activity" (
	"id" serial PRIMARY KEY NOT NULL,
	"post_id" uuid NOT NULL,
	"action" "post_activity_action" NOT NULL,
	"edited_fields" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"from_status" "post_status",
	"to_status" "post_status",
	"occurred_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "post_activity_post_order_idx" ON "post_activity" USING btree ("post_id","occurred_at" DESC NULLS LAST,"id" DESC NULLS LAST);
--> statement-breakpoint
CREATE FUNCTION public.record_post_activity() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
	changed_fields text[];
	event_time timestamptz := clock_timestamp();
BEGIN
	IF TG_OP = 'INSERT' THEN
		INSERT INTO public.post_activity (post_id, action, occurred_at)
		VALUES (NEW.id, 'CREATED', NEW.created_at);
		RETURN NEW;
	ELSIF TG_OP = 'DELETE' THEN
		INSERT INTO public.post_activity (post_id, action, occurred_at)
		VALUES (OLD.id, 'DELETED', event_time);
		RETURN OLD;
	END IF;

	changed_fields := array_remove(ARRAY[
		CASE WHEN OLD.title IS DISTINCT FROM NEW.title THEN 'title' END,
		CASE WHEN OLD.description IS DISTINCT FROM NEW.description THEN 'description' END,
		CASE WHEN OLD.type IS DISTINCT FROM NEW.type THEN 'type' END,
		CASE WHEN OLD.owner_id IS DISTINCT FROM NEW.owner_id THEN 'ownerId' END,
		CASE WHEN OLD.month IS DISTINCT FROM NEW.month THEN 'month' END,
		CASE WHEN OLD.due_date IS DISTINCT FROM NEW.due_date THEN 'dueDate' END,
		CASE WHEN OLD.go_live_date IS DISTINCT FROM NEW.go_live_date THEN 'goLiveDate' END
	], NULL);

	IF cardinality(changed_fields) > 0 THEN
		INSERT INTO public.post_activity (post_id, action, edited_fields, occurred_at)
		VALUES (NEW.id, 'EDITED', changed_fields, event_time);
	END IF;

	IF OLD.status IS DISTINCT FROM NEW.status THEN
		INSERT INTO public.post_activity (post_id, action, from_status, to_status, occurred_at)
		VALUES (NEW.id, 'STATUS_CHANGED', OLD.status, NEW.status, event_time);
	END IF;

	RETURN NEW;
END;
$$;
--> statement-breakpoint
DO $$
BEGIN
	-- Install the trigger and backfill together so new posts get one creation event.
	CREATE TRIGGER post_activity_on_change
	AFTER INSERT OR UPDATE OR DELETE ON public.posts
	FOR EACH ROW EXECUTE FUNCTION public.record_post_activity();

	INSERT INTO public.post_activity (post_id, action, occurred_at)
	SELECT id, 'CREATED', created_at FROM public.posts;
END;
$$;
