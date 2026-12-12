import { Suspense, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

import { Layers3 } from "lucide-react";
import { Sidebar } from "./sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function AppLayout() {
  const { logout } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
          <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <div className="rounded-lg bg-sidebar-primary p-2 text-sidebar-primary-foreground">
              <Layers3 className="size-4" />
            </div>
            ContentFlow
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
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

        <nav aria-label="Workspace" className="flex gap-2 border-b border-sidebar-border bg-sidebar px-4 py-2 text-sm text-sidebar-foreground md:hidden">
          {[["/dashboard", "Overview"], ["/tracker", "Content tracker"]].map(([path, label]) => (
            <NavLink key={path} to={path} className={({ isActive }) => cn(
              "rounded-lg px-3 py-2 font-medium outline-sidebar-ring hover:bg-sidebar-accent focus-visible:outline-2",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}>
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="mx-auto max-w-360 px-4 pt-5 pb-10 md:px-6 md:pt-7 lg:px-8 lg:pt-8 xl:px-10">
          <Suspense fallback={<Skeleton className="mx-auto h-64 max-w-4xl rounded-xl" role="status" aria-label="Loading page" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
