import { LayoutDashboard, ListTodo, Layers3, LogOut } from "lucide-react";

import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Content tracker",
    path: "/tracker",
    icon: ListTodo,
  },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="hidden h-dvh w-56 shrink-0 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex xl:w-60">
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="rounded-lg bg-sidebar-primary p-2 text-sidebar-primary-foreground">
          <Layers3 className="size-5" />
        </div>

        <span className="text-xl font-semibold tracking-tight">
          ContentFlow
        </span>
      </div>

      <div className="px-4">
        <div className="rounded-xl border border-sidebar-border bg-sidebar-accent p-4">
          <p className="text-sm text-sidebar-foreground/75">Current workspace</p>

          <p className="mt-1 text-lg font-semibold">Brand X</p>

          <p className="mt-1 text-sm text-sidebar-foreground/75">
            4 reels · 4 statics / month
          </p>
        </div>
      </div>

      <nav aria-label="Workspace" className="mt-7 flex-1 space-y-1.5 px-4">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-base transition-colors outline-sidebar-ring focus-visible:outline-2",
                isActive
                  ? "border-sidebar-border bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent",
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-3 border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent font-medium">
            {user?.email.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium">Brand manager</p>

            <p className="truncate text-sm text-sidebar-foreground/75">
              {user?.email}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          className="h-10 w-full justify-start gap-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onError: (error) => toast.error(error.message),
            })
          }
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
