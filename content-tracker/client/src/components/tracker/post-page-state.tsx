import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { usePostReturn } from "@/lib/post-navigation";

export function PostBackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
      <ArrowLeft className="size-4" />
      Back to {label}
    </Link>
  );
}

export function PostPageState({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  const back = usePostReturn();
  const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PostBackLink {...back} />
      {error ? (
        <div className="space-y-4 rounded-xl border bg-card p-6" role="alert">
          <h1 className="text-2xl font-semibold tracking-tight">{missing ? "Post unavailable" : "Unable to load post"}</h1>
          <p className="text-muted-foreground">{missing ? "This post may have been deleted or the link may have changed." : error.message}</p>
          {!missing && <Button onClick={onRetry}>Try again</Button>}
        </div>
      ) : (
        <div role="status" aria-label="Loading post" className="space-y-4">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      )}
    </div>
  );
}
