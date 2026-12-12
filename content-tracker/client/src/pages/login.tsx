import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { Layers3, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAuth } from "@/hooks/use-auth";

export default function LoginPage() {
  const { user, login } = useAuth();
  const { state } = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user) {
    return (
      <Navigate
        to={state?.destination ?? "/dashboard"}
        state={state?.destination?.state}
        replace
      />
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-primary p-3 text-primary-foreground">
            <Layers3 className="size-6" />
          </div>

          <span className="text-xl font-semibold">ContentFlow</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>

        <p className="mt-2 text-base text-muted-foreground">
          Sign in to manage your content workspace.
        </p>

        <form
          className="mt-8 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();

            login.mutate({ email, password });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {login.error && (
            <p role="alert" className="text-sm text-destructive">
              {login.error.message}
            </p>
          )}

          <Button type="submit" className="h-10 w-full" disabled={login.isPending}>
            {login.isPending && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            Sign in
          </Button>
        </form>
      </div>
    </main>
  );
}
