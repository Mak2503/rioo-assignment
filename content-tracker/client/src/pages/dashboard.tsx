import { Plus } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import { MonthPicker } from "@/components/common/month-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { SummaryCards } from "@/components/dashboard/summary-cards";
import { PriorityQueue } from "@/components/dashboard/priority-queue";
import { MonthlyProgress } from "@/components/dashboard/monthly-progress";
import { ReadyToPublish } from "@/components/dashboard/ready-to-publish";
import { ProductionPipeline } from "@/components/dashboard/production-pipeline";
import { ShareClientView } from "@/components/dashboard/share-client-view";

import { useDashboard } from "@/hooks/use-dashboard";
import { usePostMutations } from "@/hooks/use-posts";
import { useTrackView } from "@/lib/analytics";
import { getCurrentMonth, isMonth } from "@/lib/date";

export default function DashboardPage() {
  const [params, setParams] = useSearchParams();
  const selectedMonth = params.get("month");
  const month = isMonth(selectedMonth) ? selectedMonth : getCurrentMonth();
  const { pathname, search } = useLocation();
  const from = pathname + search;
  const { data, isPending, error, refetch } = useDashboard(month);
  const { updateStatus } = usePostMutations();
  useTrackView("dashboard_viewed", !!data && !error);

  return (
    <div className="space-y-7 sm:space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-5 rounded-2xl border bg-secondary p-5 sm:p-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Content overview</h1>
          <p className="mt-2 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            Track upcoming deadlines and publishing progress.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <MonthPicker
            label="Retainer month"
            value={month}
            className="min-w-40 flex-1"
            onChange={(value) => setParams({ month: value }, { replace: true })}
          />
          <ShareClientView month={month} />
          <Link to={`/tracker/new?month=${month}`} state={{ from }} className={buttonVariants({ className: "h-11 gap-2 px-4 text-base" })}>
            <Plus className="size-4" />
            New post
          </Link>
        </div>
      </header>

      {isPending && (
        <div className="space-y-6" role="status" aria-label="Loading overview">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border bg-card p-8 text-center" role="alert">
          <p className="mb-4 text-destructive">{error.message}</p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      )}

      {data && (
        <>
          <SummaryCards summary={data.summary} />

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(275px,0.56fr)] 2xl:grid-cols-[minmax(0,1fr)_360px]">
            <PriorityQueue posts={data.actionItems} from={from} />

            <div className="space-y-6">
              <ReadyToPublish
                posts={data.readyToPublish}
                from={from}
                isUpdating={updateStatus.isPending}
                onPublish={(post) => {
                  if (window.confirm(`Mark "${post.title}" as live?`)) {
                    updateStatus.mutate({ id: post.id, status: "LIVE" });
                  }
                }}
              />
              <MonthlyProgress progress={data.progress} />
              <ProductionPipeline pipeline={data.pipeline} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
