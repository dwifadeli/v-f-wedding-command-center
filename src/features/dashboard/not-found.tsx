"use client";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <div className="text-6xl font-bold text-muted-foreground">404</div>
      <h2 className="text-xl font-semibold text-foreground mt-4">Page not found</h2>
      <p className="text-muted-foreground mt-2">
        The page you are looking for does not exist.
      </p>
      <div className="mt-6 flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          Return to the dashboard
        </span>
      </div>
      <Button asChild className="mt-6">
        <Link to="/dashboard">Go to dashboard</Link>
      </Button>
    </div>
  );
}
