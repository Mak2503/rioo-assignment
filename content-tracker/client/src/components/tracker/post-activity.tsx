import { formatInTimeZone } from "date-fns-tz";
import { ArrowRight, ArrowRightLeft, History, Pencil, Plus, Trash2 } from "lucide-react";

import { StatusBadge } from "@/components/common/post-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePostActivity } from "@/hooks/use-posts";
import { APP_TIMEZONE } from "@/lib/date";
import type { PostActivityEvent, PostEditableField } from "@/types/post";

const actions = {
  CREATED: { label: "Post created", icon: Plus },
  EDITED: { label: "Post edited", icon: Pencil },
  STATUS_CHANGED: { label: "Status changed", icon: ArrowRightLeft },
  DELETED: { label: "Post deleted", icon: Trash2 },
} as const;

const fields: Record<PostEditableField, string> = {
  title: "title",
  description: "description",
  type: "content type",
  ownerId: "assigned owner",
  month: "retainer month",
  dueDate: "due date",
  goLiveDate: "go-live date",
};

const fieldList = new Intl.ListFormat("en", { type: "conjunction" });

function ActivityEntry({ event }: { event: PostActivityEvent }) {
  const { label, icon: Icon } = actions[event.action];

  return (
    <li className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg border bg-muted/60 text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="font-medium">{label}</p>
          <time dateTime={event.occurredAt} className="text-sm tabular-nums text-muted-foreground">
            {formatInTimeZone(event.occurredAt, APP_TIMEZONE, "d MMM yyyy, h:mm:ss a '(IST)'")}
          </time>
        </div>

        {event.action === "EDITED" && (
          <p className="text-sm text-muted-foreground">
            Updated {fieldList.format(event.editedFields.map((field) => fields[field]))}.
          </p>
        )}
        {event.action === "STATUS_CHANGED" && event.fromStatus && event.toStatus && (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={event.fromStatus} variant="muted" />
            <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">to</span>
            <StatusBadge status={event.toStatus} />
          </div>
        )}
      </div>
    </li>
  );
}

export function PostActivity({ postId }: { postId: string }) {
  const { data, error, isPending, refetch } = usePostActivity(postId);

  return (
    <Card className="gap-5 p-5 sm:p-7" role="region" aria-labelledby="post-activity-heading">
      <h2 id="post-activity-heading" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
        <History className="size-5 text-muted-foreground" aria-hidden="true" /> Activity history
      </h2>

      {isPending && <Skeleton className="h-10 w-full" role="status" aria-label="Loading post activity" />}
      {error && !data && (
        <div className="flex flex-wrap items-center gap-3" role="alert">
          <p className="text-sm text-destructive">Unable to load post activity.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>Try again</Button>
        </div>
      )}
      {data?.length === 0 && <p className="text-sm text-muted-foreground">No activity recorded yet.</p>}
      {!!data?.length && (
        <ol className="divide-y">
          {data.map((event) => <ActivityEntry key={event.id} event={event} />)}
        </ol>
      )}
    </Card>
  );
}
