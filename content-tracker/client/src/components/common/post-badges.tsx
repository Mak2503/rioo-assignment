import { cn } from "@/lib/utils";

import { STATUS_CONFIG, PRIORITY_CONFIG } from "@/config/post.config";
import type { PostStatus, PriorityLevel } from "@/types/post";

const badgeClassName =
  "inline-flex whitespace-nowrap rounded-md border border-current/25 px-2.5 py-1 text-[0.8125rem] leading-4 font-medium";

export function StatusBadge({ status, variant = "default" }: {
  status: PostStatus;
  variant?: "default" | "muted";
}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        badgeClassName,
        variant === "muted" ? "border-border px-2 py-0.5 font-normal text-muted-foreground" : config.className,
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
      className={cn(badgeClassName, config.className)}
    >
      {config.label}
    </span>
  );
}
