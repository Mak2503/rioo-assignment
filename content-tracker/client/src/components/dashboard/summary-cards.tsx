import { AlertCircle, Clock3, Send, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { Dashboard } from "@/types/dashboard";

export function SummaryCards({ summary }: { summary: Dashboard["summary"] }) {
  const items = [
    {
      label: "Overdue",
      value: summary.overdue,
      description: "Requires immediate action",
      icon: AlertCircle,
      color: "text-red-600",
    },
    {
      label: "Due soon",
      value: summary.dueSoon,
      description: "Upcoming deadlines",
      icon: Clock3,
      color: "text-amber-600",
    },
    {
      label: "Ready to publish",
      value: summary.readyToPublish,
      description: "Approved content",
      icon: Send,
      color: "text-emerald-600",
    },
    {
      label: "Awaiting client",
      value: summary.awaitingClient,
      description: "Pending client approval",
      icon: Users,
      color: "text-violet-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="gap-2.5 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base leading-tight font-medium sm:text-lg">
              {item.label}
            </h2>

            <item.icon className={`size-6 shrink-0 sm:size-7 ${item.color}`} aria-hidden="true" />
          </div>

          <p className="text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-5xl">{item.value}</p>

          <p className="text-sm text-muted-foreground">{item.description}</p>
        </Card>
      ))}
    </div>
  );
}
