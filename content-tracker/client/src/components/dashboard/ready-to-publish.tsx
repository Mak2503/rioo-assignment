import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

import { formatDate } from "@/lib/date";
import type { DashboardPost } from "@/types/post";

interface Props {
  posts: DashboardPost[];
  onPublish: (post: DashboardPost) => void;
  isUpdating: boolean;
}

export function ReadyToPublish({ posts, onPublish, isUpdating }: Props) {
  return (
    <Card className="gap-4 p-5 shadow-none">
      <div className="flex items-center gap-2">
        <Send className="size-4 text-emerald-600" />

        <h2 className="font-semibold">Ready to publish</h2>
      </div>

      {posts.length === 0 && (
        <p className="py-4 text-sm text-muted-foreground">
          No approved content waiting to go live.
        </p>
      )}

      {posts.map((post) => (
        <div key={post.id} className="space-y-3 rounded-lg border p-3">
          <p className="text-sm font-medium">{post.title}</p>

          <p className="text-xs text-muted-foreground">
            Go-live: {formatDate(post.goLiveDate)}
          </p>

          <Button
            size="sm"
            variant="outline"
            className="w-full"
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
