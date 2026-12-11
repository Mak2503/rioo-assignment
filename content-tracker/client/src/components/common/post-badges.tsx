import { cn } from "@/lib/utils";

import { STATUS_CONFIG, PRIORITY_CONFIG } from "@/config/post.config";
import type { PostStatus, PriorityLevel } from "@/types/post";

export function StatusBadge({ status }: { status: PostStatus }) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-[0.8125rem] leading-4 font-medium",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const config = PRIORITY_CONFIG[priority];

  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-[0.8125rem] leading-4 font-medium",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}
