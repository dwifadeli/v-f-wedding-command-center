// ---------------------------------------------------------------------------
// Activity logging service — centralized audit logging
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

import { supabase } from "@/lib/supabase/client";
import { isMockMode } from "@/config/env";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "RESTORE"
  | "UPLOAD"
  | "REMOVE_ATTACHMENT";

export interface ActivityLogEntry {
  workspace_id: string;
  entity_type: string;
  entity_id: string;
  action: AuditAction;
  actor_user_id: string;
  changed_fields?: Record<string, any>;
}

// Fields that must never appear in audit logs
const SENSITIVE_FIELDS = new Set([
  "password",
  "access_token",
  "refresh_token",
  "secret",
  "api_key",
  "service_role",
  "token",
  "credential",
]);

function sanitize(fields: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(fields)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_FIELDS.has(lowerKey) || lowerKey.includes("secret") || lowerKey.includes("token")) {
      sanitized[key] = "[REDACTED]";
    } else if (value && typeof value === "object") {
      sanitized[key] = sanitize(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export class ActivityLogService {
  async log(entry: ActivityLogEntry) {
    // Never log secrets
    const safeFields = entry.changed_fields ? sanitize(entry.changed_fields) : {};

    if (isMockMode()) {
      // Mock — clearly labeled, no persistence
      console.debug("[MOCK] Activity log:", {
        ...entry,
        changed_fields: safeFields,
      });
      return { success: true };
    }

    try {
      const { error } = await supabase.from("activity_history").insert({
        workspace_id: entry.workspace_id,
        entity_type: entry.entity_type,
        entity_id: entry.entity_id,
        action: entry.action,
        actor_user_id: entry.actor_user_id,
        changed_fields: safeFields,
      });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error("Activity log failed:", err);
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async list(workspaceId: string, limit = 100) {
    if (isMockMode()) return { data: [], error: null };
    return supabase
      .from("activity_history")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(limit);
  }
}

export const activityLog = new ActivityLogService();
