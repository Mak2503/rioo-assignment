import { Card } from "@/components/ui/card";
import { STATUS_CONFIG } from "@/config/post.config";
import type { Dashboard } from "@/types/dashboard";

export function ProductionPipeline({
  pipeline,
}: {
  pipeline: Dashboard["pipeline"];
}) {
  const total = pipeline.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="gap-5 p-5 sm:p-6">
      <h2 className="text-xl font-semibold tracking-tight">Production pipeline</h2>

      <div className="space-y-4">
        {pipeline.map((item) => (
          <div key={item.status}>
            <div className="mb-2 flex justify-between gap-2 text-base">
              <span>{STATUS_CONFIG[item.status].label}</span>

              <span className="font-medium tabular-nums">{item.count}</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary/70"
                style={{
                  width: `${total ? (item.count / total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
