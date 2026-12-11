import { CalendarDays, ImageIcon, Layers3, Video } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";

import { MonthPicker } from "@/components/common/month-picker";
import { StatusBadge } from "@/components/common/post-badges";
import { MonthlyProgress } from "@/components/dashboard/monthly-progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useClientView } from "@/hooks/use-client-view";
import { useTrackView } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import { formatDate, formatMonth, getCurrentMonth, isMonth } from "@/lib/date";

export default function ClientViewPage() {
  const { token = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const selectedMonth = params.get("month");
  const month = isMonth(selectedMonth) ? selectedMonth : getCurrentMonth();
  const { data, isPending, error, refetch } = useClientView(token, month);
  const invalid = error instanceof ApiError && error.status === 404;
  useTrackView("client_view_opened", !!data && !error, token);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-5 rounded-2xl border bg-accent p-5 sm:p-8">
        <div>
          <p className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Layers3 className="size-4" aria-hidden="true" /> ContentFlow
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">{data?.client ?? "Client view"}</h1>
          <p className="mt-2 text-base text-muted-foreground">Publication plan · {formatMonth(month)}</p>
        </div>
        {!invalid && (
          <MonthPicker
            label="Retainer month"
            value={month}
            className="w-full sm:w-auto sm:min-w-48"
            onChange={(value) => setParams({ month: value }, { replace: true })}
          />
        )}
      </header>

      {isPending && (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]" role="status" aria-label="Loading publication plan">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      )}

      {error && (
        <Card className="items-center gap-3 p-8 text-center" role="alert">
          <h2 className="text-xl font-semibold">{invalid ? "Client view unavailable" : "Couldn’t load the publication plan"}</h2>
          <p className="text-muted-foreground">{invalid ? "Ask your brand manager for a current link." : error.message}</p>
          {!invalid && <Button variant="outline" onClick={() => void refetch()}>Try again</Button>}
        </Card>
      )}

      {data && !error && (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="md:col-start-2 md:row-start-1">
            <MonthlyProgress progress={data.progress} />
          </div>
          <section aria-labelledby="publication-schedule" className="min-w-0 space-y-4 md:col-start-1 md:row-start-1">
            <h2 id="publication-schedule" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <CalendarDays className="size-5 text-muted-foreground" aria-hidden="true" /> Publication schedule
            </h2>
            {data.schedule.length === 0 ? (
              <Card className="p-5 text-muted-foreground">
                <p>No posts are scheduled for {formatMonth(data.month)}.</p>
              </Card>
            ) : (
              <ul className="space-y-3">
                {data.schedule.map((post, index) => {
                  const isReel = post.type === "REEL";
                  const Icon = isReel ? Video : ImageIcon;

                  return (
                    <li key={`${post.goLiveDate}-${post.title}-${index}`} className="flex items-start gap-3 rounded-xl border bg-card p-4 text-card-foreground sm:gap-4 sm:p-5">
                      <span role="img" aria-label={isReel ? "Reel" : "Static"} className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base leading-snug font-semibold wrap-break-word">{post.title}</h3>
                        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                          <div>
                            <p className="text-xs text-muted-foreground">Go-live</p>
                            <time className="mt-0.5 block text-sm font-medium tabular-nums" dateTime={post.goLiveDate}>
                              {formatDate(post.goLiveDate, "d MMM yyyy")}
                            </time>
                          </div>
                          <StatusBadge status={post.status} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
