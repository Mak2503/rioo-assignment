import { Navigate, Outlet, useLocation } from "react-router-dom";

import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function ProtectedRoute() {
  const { user, isLoading, error } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="size-6 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Unable to connect to the server.
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ destination: location }} replace />;
  }

  return <Outlet />;
}
