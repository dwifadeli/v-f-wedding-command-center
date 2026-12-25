"use client";

import { useAuth } from "@/features/auth/auth-provider";
import { LoginForm } from "@/features/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { hasRole } from "@/lib/security/roles";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "OWNER" | "EDITOR" | "VIEWER";
}

export function ProtectedRoute({
  children,
  requiredRole = "VIEWER",
}: ProtectedRouteProps) {
  const { loading, isAuthenticated, membership } = useAuth();

  if (loading || !isAuthenticated) {
    return (
      <Card className="w-full max-w-md mx-auto mt-20">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl font-bold">Sign in required</CardTitle>
          <CardDescription>
            Please sign in to access the wedding command center.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    );
  }

  // Role check
  if (requiredRole && membership) {
    if (!hasRole(membership.role, requiredRole)) {
      return (
        <Card className="w-full max-w-md mx-auto mt-20">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold">Access denied</CardTitle>
            <CardDescription>
              You do not have sufficient permissions to view this page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Required role: {requiredRole}
              </span>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-sm text-center text-muted-foreground">
              Your current role: {membership.role}
            </p>
          </CardFooter>
        </Card>
      );
    }
  }

  return <>{children}</>;
}
