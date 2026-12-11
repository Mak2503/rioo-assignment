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
    <aside className="hidden h-screen w-60 shrink-0 flex-col border-r bg-card md:sticky md:top-0 md:flex">
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="rounded-lg bg-primary p-2 text-primary-foreground">
          <Layers3 className="size-5" />
        </div>

        <span className="text-lg font-semibold tracking-tight">
          ContentFlow
        </span>
      </div>

      <div className="px-4">
        <div className="rounded-xl border bg-muted/40 p-4">
          <p className="text-xs text-muted-foreground">Current workspace</p>

          <p className="mt-1 font-semibold">Brand X</p>

          <p className="mt-1 text-xs text-muted-foreground">
            4 reels · 4 statics / month
          </p>
        </div>
      </div>

      <nav className="mt-8 flex-1 space-y-1 px-4">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60",
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-3 border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-medium">
            {user?.email.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium">Brand manager</p>

            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          className="w-full justify-start"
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
