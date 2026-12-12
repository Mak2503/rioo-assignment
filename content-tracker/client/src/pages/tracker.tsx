import { useDeferredValue } from "react";
import { Plus, Search } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthPicker } from "@/components/common/month-picker";
import { OptionSelect } from "@/components/common/option-select";
import { PostTable } from "@/components/tracker/post-table";

import { usePosts, usePostMutations } from "@/hooks/use-posts";
import { POST_STATUS_OPTIONS } from "@/config/post.config";
import { getCurrentMonth, isMonth } from "@/lib/date";
import { POST_STATUSES, POST_TYPES } from "@/types/post";

const TYPE_FILTER_OPTIONS = [
  { value: "", label: "All types" },
  { value: "REEL", label: "Reels" },
  { value: "STATIC", label: "Statics" },
] as const;

const STATUS_FILTER_OPTIONS = [{ value: "", label: "All statuses" }, ...POST_STATUS_OPTIONS];

export default function TrackerPage() {
  const [params, setParams] = useSearchParams();
  const { pathname, search } = useLocation();
  const from = pathname + search;
  const selectedMonth = params.get("month");
  const month = isMonth(selectedMonth) ? selectedMonth : getCurrentMonth();
  const query = params.get("search") ?? "";
  const deferredSearch = useDeferredValue(query);
  const status = POST_STATUSES.find((item) => item === params.get("status"));
  const type = POST_TYPES.find((item) => item === params.get("type"));
  const { data, isPending, error, refetch } = usePosts({
    month,
    search: deferredSearch.trim() || undefined,
    status,
    type,
  });
  const { remove } = usePostMutations();

  function setFilter(name: "month" | "search" | "type" | "status", value: string) {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }
    setParams(next, { replace: true });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-5 rounded-2xl border bg-accent p-5 sm:p-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Content tracker</h1>
          <p className="mt-2 text-base text-muted-foreground sm:text-lg">Manage your monthly content deliverables.</p>
        </div>
        <Link to={`/tracker/new?month=${month}`} state={{ from }} className={buttonVariants({ className: "h-11 gap-2 px-4 text-base" })}>
          <Plus className="size-4" />
          New post
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 sm:p-4">
        <div className="relative min-w-48 flex-1 basis-full lg:basis-48">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            className="h-11 bg-background pl-9 md:text-base"
            aria-label="Search posts"
            placeholder="Search posts"
            maxLength={150}
            value={query}
            onChange={(event) => setFilter("search", event.target.value)}
          />
        </div>

        <MonthPicker
          label="Retainer month"
          value={month}
          onChange={(value) => setFilter("month", value)}
          className="w-full sm:w-auto"
        />

        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <OptionSelect
            className="w-auto min-w-28 flex-1 sm:min-w-32 sm:flex-none"
            aria-label="Filter by type"
            items={TYPE_FILTER_OPTIONS}
            value={type ?? ""}
            onValueChange={(value) => setFilter("type", value ?? "")}
          />

          <OptionSelect
            className="w-auto min-w-35 flex-1 sm:min-w-39 sm:flex-none"
            aria-label="Filter by status"
            items={STATUS_FILTER_OPTIONS}
            value={status ?? ""}
            onValueChange={(value) => setFilter("status", value ?? "")}
          />
        </div>
      </div>

      {isPending && <Skeleton className="h-96 rounded-xl" role="status" aria-label="Loading posts" />}

      {error && (
        <div className="rounded-xl border bg-card p-8 text-center" role="alert">
          <p className="mb-4 text-destructive">{error.message}</p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      )}

      {data && (
        <div className="space-y-3">
          <PostTable
            posts={data}
            from={from}
            isDeleting={remove.isPending}
            onDelete={(post) => {
              if (window.confirm(`Delete "${post.title}"?`)) {
                remove.mutate(post.id);
              }
            }}
          />
          <p className="text-sm text-muted-foreground">
            {data.length} {data.length === 1 ? "post" : "posts"}
          </p>
        </div>
      )}
    </div>
  );
}
