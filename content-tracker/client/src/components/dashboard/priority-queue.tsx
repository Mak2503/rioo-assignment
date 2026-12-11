import { Video, ImageIcon, CheckCircle2, ArrowUpRight, Pencil } from "lucide-react";
import { Link } from "react-router-dom";

import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

import { StatusBadge, PriorityBadge } from "@/components/common/post-badges";

import { formatDate } from "@/lib/date";
import { postPath } from "@/lib/post-navigation";

import type { DashboardPost } from "@/types/post";

interface Props {
  posts: DashboardPost[];
  from: string;
}

export function PriorityQueue({ posts, from }: Props) {
  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 bg-(--queue-header) p-5 sm:p-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Priority queue</h2>

          <p className="mt-1 text-base text-muted-foreground">
            Sorted by urgency and upcoming deadlines
          </p>
        </div>

        <span className="rounded-full border border-foreground/15 bg-card/60 px-3 py-1 text-sm font-medium">
          {posts.length} pending
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-12 text-center">
          <CheckCircle2 className="size-9 text-emerald-600" />

          <p className="text-lg font-semibold">You're all caught up</p>

          <p className="text-base text-muted-foreground">
            No pending content for this month.
          </p>
        </div>
      ) : (
        <div className="divide-y">
          {posts.map((post) => {
            const Icon = post.type === "REEL" ? Video : ImageIcon;

            return (
              <div
                key={post.id}
                className="flex items-start gap-3 p-4 transition-colors hover:bg-muted/35 sm:gap-4 sm:p-6"
              >
                <div className="hidden shrink-0 rounded-lg bg-muted p-3 sm:block">
                  <Icon className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={postPath(post.id)} state={{ from }} className="inline-flex min-w-0 items-center gap-1.5 text-lg leading-snug font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
                      <span className="min-w-0 break-words">{post.title}</span>
                      <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                    </Link>

                    <PriorityBadge priority={post.priority.level} />
                  </div>

                  <p className="text-base font-medium">{post.priority.reason}</p>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={post.status} variant="muted" />

                    {post.waitingOn && <span className="text-sm text-muted-foreground">Waiting on {post.waitingOn.name}</span>}
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>Due {formatDate(post.dueDate)}</span>

                    <span>Go-live {formatDate(post.goLiveDate)}</span>
                  </div>
                </div>

                <Link
                  to={`${postPath(post.id)}/edit`}
                  state={{ from }}
                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                  aria-label={`Edit ${post.title}`}
                >
                  <Pencil className="size-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
