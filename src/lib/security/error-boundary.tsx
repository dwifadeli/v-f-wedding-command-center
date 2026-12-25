// ---------------------------------------------------------------------------
// Error boundary — global error handling
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

import { Component, ErrorInfo, ReactNode } from "react";
import { useToast } from "@/components/ui/toast";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Error boundary caught:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">
            Something went wrong
          </h2>
          <p className="text-muted-foreground mb-4">
            {this.state.error?.message || "An unexpected error occurred."}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
            }}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Hook version of error boundary
// ---------------------------------------------------------------------------

import { useState, useCallback } from "react";

export function useErrorBoundary() {
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  const capture = useCallback((err: Error, info?: string) => {
    console.error("Captured error:", err, info);
    setError(err);
    toast({
      title: "Error",
      description: err.message || "An unexpected error occurred.",
    });
  }, [toast]);

  const clear = useCallback(() => setError(null), []);

  return { error, capture, clear };
}
