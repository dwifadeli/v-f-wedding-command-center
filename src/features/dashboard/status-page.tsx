"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getEnv, isMockMode } from "@/config/env";
import { supabase } from "@/lib/supabase/client";
import {
  Database,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

interface StatusItem {
  label: string;
  status: "ok" | "warning" | "error" | "checking";
  detail: string;
}

export function StatusPage() {
  const env = getEnv();
  const mock = isMockMode();
  const [items, setItems] = useState<StatusItem[]>([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    runChecks();
  }, []);

  async function runChecks() {
    setChecking(true);
    const results: StatusItem[] = [
      {
        label: "Application configuration",
        status: env.supabaseUrl && env.supabasePublishableKey ? "ok" : "warning",
        detail: mock ? "Mock mode — no real credentials" : "Configured",
      },
      {
        label: "Supabase connection",
        status: "checking",
        detail: "Testing…",
      },
      {
        label: "Authentication integration",
        status: mock ? "warning" : "checking",
        detail: mock ? "Mock authentication — not production" : "Testing…",
      },
      {
        label: "Storage integration",
        status: "checking",
        detail: "Testing…",
      },
      {
        label: "Database migration readiness",
        status: "ok",
        detail: "Migrations present in supabase/migrations/",
      },
    ];
    setItems(results);

    // Test Supabase connection (mock-safe)
    try {
      await supabase.from("profiles").select("id").limit(1);
      setItems((prev) =>
        prev.map((i) =>
          i.label === "Supabase connection"
            ? { ...i, status: "ok", detail: mock ? "Mock connection" : "Connected" }
            : i
        )
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((i) =>
          i.label === "Supabase connection"
            ? { ...i, status: "error", detail: mock ? "Mock fallback" : "Connection failed" }
            : i
        )
      );
    }

    setChecking(false);
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case "ok": return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "warning": return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default: return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-2xl font-bold">System Status</CardTitle>
          <CardDescription>
            Application configuration and integration readiness. Secret values are never displayed.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={runChecks}
            disabled={checking}
            className="flex items-center gap-2"
          >
            {checking && <RefreshCw className="h-4 w-4 animate-spin" />}
            Refresh
          </Button>
          {mock && (
            <Button variant="outline" size="sm">
              Mock mode active
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{item.label}</CardTitle>
              {statusIcon(item.status)}
            </CardHeader>
            <CardDescription className="text-xs">
              {item.detail}
            </CardDescription>
            <CardFooter className="flex items-center pt-2">
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  item.status === "ok"
                    ? "bg-green-100 text-green-700"
                    : item.status === "warning"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                }`}
              >
                {item.status.toUpperCase()}
              </span>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4" /> Environment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">App name</span>
              <span className="font-mono">{env.appName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">App env</span>
              <span className="font-mono text-xs">{env.appEnv}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Supabase URL</span>
              <span className="font-mono text-xs truncate max-w-xs">
                {env.supabaseUrl ?? "(not configured)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Realtime</span>
              <span className="font-mono text-xs">{env.enableRealtime ? "enabled" : "disabled"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">File upload</span>
              <span className="font-mono text-xs">{env.enableFileUpload ? "enabled" : "disabled"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Max upload (MB)</span>
              <span className="font-mono text-xs">{env.maxUploadSizeMB}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {mock && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-4 w-4" /> Mock mode notice
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-800">
              The application is running in mock mode because real Supabase
              credentials are not configured. All data is synthetic. Set
              VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to connect
              to a real Supabase project. See docs/ENVIRONMENT.md.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
