"use client";

import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/auth-provider";
import { useToast } from "@/components/ui/toast";
import {
  LayoutDashboard,
  AlertTriangle,
  LogOut,
} from "lucide-react";

export function DashboardShell() {
  const { user, signOut, isMock, membership } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast({ title: "Signed out", description: "You have been logged out." });
    navigate("/login");
  };

  const mockBadge = isMock ? (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-yellow-500/10 text-yellow-700 text-xs border border-yellow-200">
      <AlertTriangle className="h-3 w-3" /> MOCK
    </span>
  ) : null;

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card">
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
              <span className="text-sm font-bold">V+F</span>
            </div>
            <span className="font-semibold text-foreground">{mockBadge}</span>
          </div>

          <nav className="space-y-1">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
            >
              <LayoutDashboard className="h-4 w-4" /> Status
            </a>
          </nav>

          <div className="mt-auto pt-6 border-t border-border">
            <div className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="truncate">{user?.email ?? "User"}</span>
              {membership && (
                <span className="px-2 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                  {membership.role}
                </span>
              )}
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-destructive rounded-lg transition"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-background p-6">
        <Outlet />
      </main>
    </div>
  );
}
