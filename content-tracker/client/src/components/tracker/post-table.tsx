import { Pencil, Trash2, Video, ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import type { Post } from "@/types/post";

interface Props {
  posts: Post[];
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
  isDeleting: boolean;
}

export function PostTable({ posts, onEdit, onDelete, isDeleting }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="min-w-52">Post</TableHead>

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
              <TableCell className="py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    {post.type === "REEL" ? (
                      <Video className="size-4" />
                    ) : (
                      <ImageIcon className="size-4" />
                    )}
                  </div>

                  <span className="font-medium">{post.title}</span>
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
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Edit ${post.title}`}
                    onClick={() => onEdit(post)}
                  >
                    <Pencil className="size-4" />
                  </Button>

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
