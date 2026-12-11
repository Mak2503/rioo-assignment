import { NavLink, Outlet } from "react-router-dom";

import { Layers3 } from "lucide-react";
import { Sidebar } from "./sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function AppLayout() {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b bg-card p-4 md:hidden">
          <div className="flex items-center gap-2 font-semibold">
            <Layers3 className="size-5" />
            ContentFlow
          </div>

          <Button
            variant="ghost"
            size="sm"
            disabled={logout.isPending}
            onClick={() =>
              logout.mutate(undefined, {
                onError: (error) => toast.error(error.message),
              })
            }
          >
            Sign out
          </Button>
        </header>

        <nav className="flex gap-5 border-b bg-card px-4 py-3 text-sm md:hidden">
          <NavLink to="/dashboard">Overview</NavLink>
          <NavLink to="/tracker">Tracker</NavLink>
        </nav>

        <main className="mx-auto max-w-360 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
