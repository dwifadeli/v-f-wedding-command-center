// ---------------------------------------------------------------------------
// Realtime subscription layer — Supabase Realtime with mock fallback
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

import { supabase } from "@/lib/supabase/client";
import { isMockMode } from "@/config/env";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RealtimeEvent = "INSERT" | "UPDATE" | "DELETE";

export interface RealtimePayload<T = any> {
  eventType: RealtimeEvent;
  schema: string;
  table: string;
  commit_timestamp: string;
  new: T | null;
  old: T | null;
}

export interface RealtimeSubscription {
  channel: string;
  unsubscribe: () => void;
}

// ---------------------------------------------------------------------------
// Subscription manager — prevents duplicate listeners, handles cleanup
// ---------------------------------------------------------------------------

export class RealtimeManager {
  private subscriptions = new Map<string, () => void>();
  private mockListeners = new Map<string, Array<(payload: any) => void>>();

  // Subscribe to a table within a workspace
  subscribe<T = any>(
    table: string,
    workspaceId: string,
    onEvent: (payload: RealtimePayload<T>) => void,
    eventFilter?: RealtimeEvent[]
  ): RealtimeSubscription {
    const channelName = `workspace:${workspaceId}:table:${table}`;
    const key = `${channelName}:${JSON.stringify(eventFilter)}`;

    // Prevent duplicate listeners for the same channel+filter
    if (this.subscriptions.has(key)) {
      return {
        channel: channelName,
        unsubscribe: () => this.unsubscribe(key),
      };
    }

    if (isMockMode()) {
      // Mock realtime — no actual events, just register the listener
      if (!this.mockListeners.has(key)) {
        this.mockListeners.set(key, []);
      }
      this.mockListeners.get(key)!.push(onEvent);
      return {
        channel: channelName,
        unsubscribe: () => {
          const listeners = this.mockListeners.get(key);
          if (listeners) {
            const idx = listeners.indexOf(onEvent);
            if (idx >= 0) listeners.splice(idx, 1);
            if (listeners.length === 0) {
              this.mockListeners.delete(key);
            }
          }
        },
      };
    }

    try {
      const channel = supabase.channel(channelName);

      channel
        .on(
          "postgres_changes",
          {
            event: "*", // Supabase handles INSERT/UPDATE/DELETE
            schema: "public",
            table,
            filter: `workspace_id=eq.${workspaceId}`,
          },
          (payload: any) => {
            const eventType = payload.eventType as RealtimeEvent;
            if (eventFilter && !eventFilter.includes(eventType)) return;
            onEvent({
              eventType,
              schema: payload.schema,
              table: payload.table,
              commit_timestamp: payload.commit_timestamp,
              new: payload.new,
              old: payload.old,
            });
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            // Channel ready
          }
        });

      this.subscriptions.set(key, () => {
        channel.unsubscribe();
      });

      return {
        channel: channelName,
        unsubscribe: () => this.unsubscribe(key),
      };
    } catch (err) {
      console.error(`Realtime subscription failed for ${table}:`, err);
      return {
        channel: channelName,
        unsubscribe: () => {},
      };
    }
  }

  // Subscribe to a specific row
  subscribeToRow<T = any>(
    table: string,
    rowId: string,
    onEvent: (payload: RealtimePayload<T>) => void,
    eventFilter?: RealtimeEvent[]
  ): RealtimeSubscription {
    const channelName = `workspace:table:${table}:row:${rowId}`;
    const key = `${channelName}:${JSON.stringify(eventFilter)}`;

    if (this.subscriptions.has(key)) {
      return {
        channel: channelName,
        unsubscribe: () => this.unsubscribe(key),
      };
    }

    if (isMockMode()) {
      if (!this.mockListeners.has(key)) {
        this.mockListeners.set(key, []);
      }
      this.mockListeners.get(key)!.push(onEvent);
      return {
        channel: channelName,
        unsubscribe: () => {
          const listeners = this.mockListeners.get(key);
          if (listeners) {
            const idx = listeners.indexOf(onEvent);
            if (idx >= 0) listeners.splice(idx, 1);
            if (listeners.length === 0) this.mockListeners.delete(key);
          }
        },
      };
    }

    try {
      const channel = supabase.channel(channelName);

      channel
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table,
            filter: `id=eq.${rowId}`,
          },
          (payload: any) => {
            const eventType = payload.eventType as RealtimeEvent;
            if (eventFilter && !eventFilter.includes(eventType)) return;
            onEvent({
              eventType,
              schema: payload.schema,
              table: payload.table,
              commit_timestamp: payload.commit_timestamp,
              new: payload.new,
              old: payload.old,
            });
          }
        )
        .subscribe();

      this.subscriptions.set(key, () => {
        channel.unsubscribe();
      });

      return {
        channel: channelName,
        unsubscribe: () => this.unsubscribe(key),
      };
    } catch (err) {
      console.error(`Realtime row subscription failed for ${table}:${rowId}:`, err);
      return {
        channel: channelName,
        unsubscribe: () => {},
      };
    }
  }

  private unsubscribe(key: string) {
    const unsubscribe = this.subscriptions.get(key);
    if (unsubscribe) {
      unsubscribe();
      this.subscriptions.delete(key);
    }
  }

  // Clean up all subscriptions
  unsubscribeAll() {
    this.subscriptions.forEach((unsub) => unsub());
    this.subscriptions.clear();
    this.mockListeners.clear();
  }

  // Mock: simulate an event (for testing only)
  mockEmit(key: string, payload: any) {
    if (!isMockMode()) return;
    const listeners = this.mockListeners.get(key);
    if (listeners) {
      listeners.forEach((cb) => cb(payload));
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton instance
// ---------------------------------------------------------------------------

export const realtimeManager = new RealtimeManager();

// ---------------------------------------------------------------------------
// Hook-friendly subscription helpers
// ---------------------------------------------------------------------------

export interface UseRealtimeOptions<T = any> {
  table: string;
  workspaceId: string;
  onEvent: (payload: RealtimePayload<T>) => void;
  eventFilter?: RealtimeEvent[];
  enabled?: boolean;
}

export function useRealtimeSubscription<T = any>(
  options: UseRealtimeOptions<T>
) {
  const { table, workspaceId, onEvent, eventFilter } = options;

  // Effect-based management would go here in a component context.
  // This is exposed as a function for manual lifecycle control.
  return {
    subscribe: () =>
      realtimeManager.subscribe(table, workspaceId, onEvent, eventFilter),
    unsubscribeAll: () => realtimeManager.unsubscribeAll(),
  };
}
