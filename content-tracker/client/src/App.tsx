import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { ProtectedRoute } from "@/components/layout/protected-route";
import { AppLayout } from "@/components/layout/app-layout";

import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import TrackerPage from "@/pages/tracker";
import PostDetailPage from "@/pages/post-detail";
import ClientViewPage from "@/pages/client-view";

const PostEditorPage = lazy(() => import("@/pages/post-editor"));

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/client/:token" element={<ClientViewPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/tracker" element={<TrackerPage />} />
          <Route path="/tracker/new" element={<PostEditorPage />} />
          <Route path="/tracker/:postId" element={<PostDetailPage />} />
          <Route path="/tracker/:postId/edit" element={<PostEditorPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
