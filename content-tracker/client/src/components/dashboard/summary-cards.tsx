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
      background: "bg-red-50",
    },
    {
      label: "Due soon",
      value: summary.dueSoon,
      description: "Upcoming deadlines",
      icon: Clock3,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Ready to publish",
      value: summary.readyToPublish,
      description: "Approved content",
      icon: Send,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Awaiting client",
      value: summary.awaitingClient,
      description: "Pending client approval",
      icon: Users,
      color: "text-violet-600",
      background: "bg-violet-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="gap-3 p-4 shadow-none sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              {item.label}
            </p>

            <div className={`rounded-lg p-2 ${item.background}`}>
              <item.icon className={`size-4 ${item.color}`} />
            </div>
          </div>

          <p className="text-3xl font-semibold tracking-tight">{item.value}</p>

          <p className="text-xs text-muted-foreground">{item.description}</p>
        </Card>
      ))}
    </div>
  );
}
