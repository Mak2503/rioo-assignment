import { Video, ImageIcon, CheckCircle2, ArrowUpRight } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { StatusBadge, PriorityBadge } from "@/components/common/post-badges";

import { formatDate } from "@/lib/date";

import type { DashboardPost } from "@/types/post";

interface Props {
  posts: DashboardPost[];
  onSelect: (post: DashboardPost) => void;
}

export function PriorityQueue({ posts, onSelect }: Props) {
  return (
    <Card className="gap-0 overflow-hidden p-0 shadow-none">
      <div className="flex items-center justify-between border-b p-5">
        <div>
          <h2 className="font-semibold">Priority queue</h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Sorted by urgency and upcoming deadlines
          </p>
        </div>

        <span className="text-sm text-muted-foreground">
          {posts.length} pending
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-12 text-center">
          <CheckCircle2 className="size-9 text-emerald-600" />

          <p className="font-medium">You're all caught up</p>

          <p className="text-sm text-muted-foreground">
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
                className="flex items-start gap-3 p-4 transition-colors hover:bg-muted/30 sm:p-5"
              >
                <div className="rounded-lg bg-muted p-3">
                  <Icon className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{post.title}</p>

                    <PriorityBadge priority={post.priority.level} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={post.status} />

                    <span className="text-xs text-muted-foreground">
                      Waiting on {post.waitingOn?.name ?? "—"}
                    </span>
                  </div>

                  <p className="text-sm font-medium">{post.priority.reason}</p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>Due: {formatDate(post.dueDate)}</span>

                    <span>Go-live: {formatDate(post.goLiveDate)}</span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${post.title}`}
                  onClick={() => onSelect(post)}
                >
                  <ArrowUpRight className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
