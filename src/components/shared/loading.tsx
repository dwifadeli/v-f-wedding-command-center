"use client";

import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  const sizes = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-8 w-8" };
  return (
    <div className={`flex items-center justify-center ${className ?? ""}`}>
      <Loader2 className={`animate-spin ${sizes[size]} text-primary`} />
    </div>
  );
}

interface LoadingSkeletonProps {
  className?: string;
}

export function LoadingSkeleton({ className }: LoadingSkeletonProps = {}) {
  return (
    <div
      className={[
        "animate-pulse rounded-md bg-muted",
        className,
      ].filter(Boolean).join(" ")}
    />
  );
}
