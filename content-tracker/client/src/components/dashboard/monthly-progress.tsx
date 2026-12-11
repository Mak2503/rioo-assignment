import { Card } from "@/components/ui/card";
import { Video, ImageIcon } from "lucide-react";

import type { Dashboard } from "@/types/dashboard";

function ProgressBar({ value }: { value: number }) {
  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-label="Publication progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full bg-primary transition-all"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export function MonthlyProgress({
  progress,
}: {
  progress: Dashboard["progress"];
}) {
  const items = [
    {
      label: "Reels",
      icon: Video,
      ...progress.reels,
    },
    {
      label: "Statics",
      icon: ImageIcon,
      ...progress.statics,
    },
  ];

  return (
    <Card className="gap-5 p-5 shadow-none">
      <div>
        <h2 className="font-semibold">Monthly deliverables</h2>

        <p className="mt-1 text-xs text-muted-foreground">
          Retainer completion
        </p>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-semibold">
            {progress.published}
            <span className="text-lg text-muted-foreground">
              {" "}
              / {progress.target}
            </span>
          </p>

          <p className="mt-1 text-xs text-muted-foreground">Posts published</p>
        </div>

        <span className="text-sm font-medium">{progress.percentage}%</span>
      </div>

      <ProgressBar value={progress.percentage} />

      <div className="space-y-5 border-t pt-5">
        {items.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <item.icon className="size-4 text-muted-foreground" />

                <span className="text-sm font-medium">{item.label}</span>
              </div>

              <span className="text-sm">
                {item.published}/{item.target}
              </span>
            </div>

            <ProgressBar value={(item.published / item.target) * 100} />

            <p className="text-xs text-muted-foreground">
              {item.planned} planned · {item.published} published
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
