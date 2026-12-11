import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Send } from "lucide-react";
import { Link } from "react-router-dom";

import { formatDate } from "@/lib/date";
import { postPath } from "@/lib/post-navigation";
import type { DashboardPost } from "@/types/post";

interface Props {
  posts: DashboardPost[];
  from: string;
  onPublish: (post: DashboardPost) => void;
  isUpdating: boolean;
}

export function ReadyToPublish({ posts, from, onPublish, isUpdating }: Props) {
  return (
    <Card className="gap-4 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Send className="size-5 text-primary" />

        <h2 className="text-xl font-semibold tracking-tight">Ready to publish</h2>
      </div>

      {posts.length === 0 && (
        <p className="text-base text-muted-foreground">
          No approved content waiting to go live.
        </p>
      )}

      {posts.map((post) => (
        <div key={post.id} className="min-w-0 space-y-3 rounded-lg border bg-background p-3">
          <Link to={postPath(post.id)} state={{ from }} className="inline-flex max-w-full items-center gap-1.5 text-base font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
            <span className="min-w-0 break-words">{post.title}</span>
            <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          </Link>

          <p className="text-sm text-muted-foreground">
            Go-live {formatDate(post.goLiveDate)}
          </p>

          <Button
            variant="outline"
            className="h-9 w-full bg-card"
            disabled={isUpdating}
            onClick={() => onPublish(post)}
          >
            Mark as live
          </Button>
        </div>
      ))}
    </Card>
  );
}
