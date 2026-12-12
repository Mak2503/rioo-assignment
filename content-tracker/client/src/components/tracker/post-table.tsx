import { ArrowUpRight, Pencil, Trash2, Video, ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/post-badges";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { formatDate } from "@/lib/date";
import { postPath } from "@/lib/post-navigation";
import type { Post } from "@/types/post";

interface Props {
  posts: Post[];
  from: string;
  onDelete: (post: Post) => void;
  isDeleting: boolean;
}

export function PostTable({ posts, from, onDelete, isDeleting }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table className="text-base">
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead className="h-12 min-w-52 pl-4">Post</TableHead>

            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Due date</TableHead>
            <TableHead>Go-live date</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {posts.map((post) => (
            <TableRow key={post.id}>
              <TableCell className="py-4 pl-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    {post.type === "REEL" ? (
                      <Video className="size-4" />
                    ) : (
                      <ImageIcon className="size-4" />
                    )}
                  </div>

                  <Link to={postPath(post.id)} state={{ from }} className="inline-flex min-w-0 items-center gap-1.5 font-semibold whitespace-normal hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
                    <span className="min-w-0 break-words">{post.title}</span>
                    <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                  </Link>
                </div>
              </TableCell>

              <TableCell>{post.type === "REEL" ? "Reel" : "Static"}</TableCell>

              <TableCell>
                <StatusBadge status={post.status} />
              </TableCell>

              <TableCell>{post.owner.name}</TableCell>

              <TableCell>{formatDate(post.dueDate)}</TableCell>

              <TableCell>{formatDate(post.goLiveDate)}</TableCell>

              <TableCell>
                <div className="flex items-center gap-1">
                  <Link
                    to={`${postPath(post.id)}/edit`}
                    state={{ from }}
                    className={buttonVariants({ size: "icon", variant: "ghost" })}
                    aria-label={`Edit ${post.title}`}
                  >
                    <Pencil className="size-4" />
                  </Link>

                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    aria-label={`Delete ${post.title}`}
                    disabled={isDeleting}
                    onClick={() => onDelete(post)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}

          {posts.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="h-40 text-center text-muted-foreground"
              >
                No posts match your filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
