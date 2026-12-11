import { useState, useDeferredValue } from "react";
import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { NativeSelect } from "@/components/common/native-select";
import { PostTable } from "@/components/tracker/post-table";
import { PostDialog } from "@/components/tracker/post-dialog";

import { usePosts, usePostMutations } from "@/hooks/use-posts";

import { STATUS_CONFIG } from "@/config/post.config";
import { getCurrentMonth } from "@/lib/date";

import {
  POST_STATUSES,
  type Post,
  type PostStatus,
  type PostType,
} from "@/types/post";

export default function TrackerPage() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState<PostStatus | "">("");

  const [type, setType] = useState<PostType | "">("");

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);

  const deferredSearch = useDeferredValue(search);

  const { data, isPending, error, refetch } = usePosts({
    month,
    search: deferredSearch || undefined,
    status: status || undefined,
    type: type || undefined,
  });

  const { remove } = usePostMutations();

  function openPost(post: Post | null) {
    setSelectedPost(post);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Content tracker
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your monthly content deliverables.
          </p>
        </div>

        <Button onClick={() => openPost(null)}>
          <Plus className="size-4" />
          New post
        </Button>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            className="pl-9"
            aria-label="Search posts"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Input
          type="month"
          aria-label="Select month"
          className="w-auto"
          value={month}
          onChange={(e) => {
            if (e.target.value) {
              setMonth(e.target.value);
            }
          }}
        />

        <NativeSelect
          className="w-36"
          aria-label="Filter by type"
          value={type}
          onChange={(e) => setType(e.target.value as PostType | "")}
        >
          <option value="">All types</option>
          <option value="REEL">Reels</option>
          <option value="STATIC">Statics</option>
        </NativeSelect>

        <NativeSelect
          className="w-40"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as PostStatus | "")}
        >
          <option value="">All statuses</option>

          {POST_STATUSES.map((item) => (
            <option key={item} value={item}>
              {STATUS_CONFIG[item].label}
            </option>
          ))}
        </NativeSelect>
      </div>

      {isPending && <Skeleton className="h-96 rounded-xl" />}

      {error && (
        <div className="rounded-xl border bg-card p-8 text-center">
          <p className="mb-4 text-destructive">{error.message}</p>

          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      {data && (
        <>
          <PostTable
            posts={data}
            isDeleting={remove.isPending}
            onEdit={openPost}
            onDelete={(post) => {
              if (window.confirm(`Delete "${post.title}"?`)) {
                remove.mutate(post.id);
              }
            }}
          />

          <p className="text-sm text-muted-foreground">
            Showing {data.length} posts
          </p>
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
