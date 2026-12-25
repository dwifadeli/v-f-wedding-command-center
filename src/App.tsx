import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "@/providers/app-provider";
import { LoginForm } from "@/features/auth/login-form";
import { ProtectedRoute } from "@/features/auth/protected-route";
import { DashboardShell } from "@/features/dashboard/shell";
import { StatusPage } from "@/features/dashboard/status-page";
import { NotFoundPage } from "@/features/dashboard/not-found";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { useEffect } from "react";
import { isMockMode } from "@/config/env";

export function App() {
  const { loading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Show a one-time warning when mock mode is active
  useEffect(() => {
    if (isMockMode() && !sessionStorage.getItem("vf-mock-warning-shown")) {
      toast({
        title: "Mock mode active",
        description: "Running without real Supabase credentials. Data is synthetic — not production.",
      });
      sessionStorage.setItem("vf-mock-warning-shown", "true");
    }
  }, [toast]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          {/* Public auth route */}
          <Route
            path="/login"
            element={
              !isAuthenticated ? (
                <div className="flex h-screen items-center justify-center">
                  <LoginForm />
                </div>
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          />

          {/* Protected app routes */}
          <Route
            element={
              <ProtectedRoute requiredRole="VIEWER">
                <DashboardShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<StatusPage />} />
            <Route path="dashboard" element={<StatusPage />} />
            <Route path="not-found" element={<NotFoundPage />} />
          </Route>

          {/* Redirect root */}
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            }
          />

          {/* Not found */}
          <Route path="*" element={<Navigate to="/not-found" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
