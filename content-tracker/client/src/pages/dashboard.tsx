import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { SummaryCards } from "@/components/dashboard/summary-cards";
import { PriorityQueue } from "@/components/dashboard/priority-queue";
import { MonthlyProgress } from "@/components/dashboard/monthly-progress";
import { ReadyToPublish } from "@/components/dashboard/ready-to-publish";
import { ProductionPipeline } from "@/components/dashboard/production-pipeline";

import { PostDialog } from "@/components/tracker/post-dialog";

import { useDashboard } from "@/hooks/use-dashboard";
import { usePostMutations } from "@/hooks/use-posts";

import { getCurrentMonth } from "@/lib/date";
import type { Post } from "@/types/post";

export default function DashboardPage() {
  const [month, setMonth] = useState(getCurrentMonth);

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isPending, error, refetch } = useDashboard(month);

  const { updateStatus } = usePostMutations();

  function openPost(post: Post | null) {
    setSelectedPost(post);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Content overview
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Here's what needs your attention today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Input
            type="month"
            aria-label="Select retainer month"
            className="w-auto"
            value={month}
            onChange={(e) => {
              if (e.target.value) {
                setMonth(e.target.value);
              }
            }}
          />

          <Button onClick={() => openPost(null)}>
            <Plus className="size-4" />
            New post
          </Button>
        </div>
      </header>

      {isPending && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>

          <Skeleton className="h-96 rounded-xl" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border bg-card p-8 text-center">
          <p className="mb-4 text-sm text-destructive">{error.message}</p>

          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      {data && (
        <>
          <SummaryCards summary={data.summary} />

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <PriorityQueue posts={data.actionItems} onSelect={openPost} />

            <div className="space-y-6">
              <ReadyToPublish
                posts={data.readyToPublish}
                isUpdating={updateStatus.isPending}
                onPublish={(post) => {
                  if (window.confirm(`Mark "${post.title}" as live?`)) {
                    updateStatus.mutate({
                      id: post.id,
                      status: "LIVE",
                    });
                  }
                }}
              />

              <MonthlyProgress progress={data.progress} />

              <ProductionPipeline pipeline={data.pipeline} />
            </div>
          </div>
        </>
      )}

      <PostDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        post={selectedPost}
        month={month}
      />
    </div>
  );
}
