import { CalendarDays, ImageIcon, Pencil, Video } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { StatusBadge } from "@/components/common/post-badges";
import { PostActivity } from "@/components/tracker/post-activity";
import { PostBackLink, PostPageState } from "@/components/tracker/post-page-state";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePost } from "@/hooks/use-posts";
import { formatDate, formatMonth } from "@/lib/date";
import { postPath, usePostReturn } from "@/lib/post-navigation";

export default function PostDetailPage() {
  const { postId = "" } = useParams();
  const { data: post, error, refetch } = usePost(postId);
  const back = usePostReturn(post?.month);

  if (!post || error) return <PostPageState error={error} onRetry={() => void refetch()} />;

  const TypeIcon = post.type === "REEL" ? Video : ImageIcon;

  return (
    <article className="mx-auto max-w-5xl space-y-6">
      <PostBackLink {...back} />
      <header className="flex flex-wrap items-start justify-between gap-5 rounded-2xl border bg-accent p-5 sm:p-8">
        <div className="min-w-0 flex-1 basis-60 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-foreground">
              <TypeIcon className="size-4" />
              {post.type === "REEL" ? "Reel" : "Static"}
            </span>
            <StatusBadge status={post.status} />
          </div>
          <h1 className="text-4xl font-semibold break-words tracking-tight sm:text-5xl">{post.title}</h1>
        </div>
        <Link to={`${postPath(post.id)}/edit`} state={{ from: back.to }} className={buttonVariants({ className: "h-11 gap-2 px-4" })}>
          <Pencil className="size-4" />
          Edit post
        </Link>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0 space-y-6">
          <Card className="gap-5 p-5 sm:p-7">
            <h2 className="text-xl font-semibold tracking-tight">Description</h2>
            <p className="text-base leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
              {post.description || "No description added."}
            </p>
          </Card>

          <PostActivity postId={post.id} />
        </div>

        <Card className="gap-5 p-5 sm:p-6">
          <h2 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <CalendarDays className="size-5 text-muted-foreground" />
            Schedule
          </h2>

          <dl className="space-y-4 text-base">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Retainer month</dt>
              <dd><time dateTime={post.month}>{formatMonth(post.month)}</time></dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Due date</dt>
              <dd><time dateTime={post.dueDate}>{formatDate(post.dueDate, "d MMM yyyy")}</time></dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Go-live date</dt>
              <dd><time dateTime={post.goLiveDate}>{formatDate(post.goLiveDate, "d MMM yyyy")}</time></dd>
            </div>
            <div className="border-t pt-4">
              <dt className="text-sm font-medium text-muted-foreground">Assigned owner</dt>
              <dd className="break-words">{post.owner.name} <span className="block text-sm text-muted-foreground">{post.owner.role}</span></dd>
            </div>
          </dl>
        </Card>
      </div>
    </article>
  );
}
