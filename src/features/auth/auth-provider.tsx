"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import { isMockMode } from "@/config/env";
import type {
  AuthContextType,
  AuthUser,
  AuthSession,
  WorkspaceMembership,
} from "@/lib/security/roles";
import { MOCK_USER, MOCK_SESSION, MOCK_MEMBERSHIP } from "@/lib/security/roles";

const AuthContext = createContext<AuthContextType | null>(null);

// ---------------------------------------------------------------------------
// Auth Provider — wraps Supabase Auth with mock-mode fallback
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const mock = isMockMode();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [membership, setMembership] = useState<WorkspaceMembership | null>(null);

  // Initialize auth state on mount
  useEffect(() => {
    if (mock) {
      setUser(MOCK_USER);
      setSession(MOCK_SESSION);
      setMembership(MOCK_MEMBERSHIP);
      setLoading(false);
      return;
    }

    const initialize = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (data.session) {
          setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in ?? 0,
            expires_at: data.session.expires_at ?? null,
            user: mapSupabaseUser(data.session.user),
          });
          setUser(mapSupabaseUser(data.session.user));
          await loadMembership(data.session.user.id);
        }
      } catch (err) {
        console.error("Auth initialization failed", err);
      } finally {
        setLoading(false);
      }
    };

    void initialize();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        const mapped = mapSupabaseUser(session.user);
        setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_in: session.expires_in ?? 0,
          expires_at: session.expires_at ?? null,
          user: mapped,
        });
        setUser(mapped);
        await loadMembership(session.user.id);
      } else {
        setSession(null);
        setUser(null);
        setMembership(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadMembership = useCallback(async (userId: string) => {
    if (mock) return;
    try {
      const { data } = await supabase
        .from("workspace_members")
        .select("workspace_id, user_id, role")
        .eq("user_id", userId)
        .maybeSingle();
      if (data) {
        const row = data as any;
        setMembership({
          workspaceId: row.workspace_id,
          userId: row.user_id,
          role: row.role as any,
        });
      }
    } catch (err) {
      console.error("Failed to load workspace membership", err);
    }
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (mock) {
        // Mock sign-in: accept any credentials, clearly labeled
        setUser(MOCK_USER);
        setSession(MOCK_SESSION);
        setMembership(MOCK_MEMBERSHIP);
        return { error: null };
      }
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) return { error: new Error(error.message) };
        if (data.session && data.user) {
          const mapped = mapSupabaseUser(data.user);
          setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in ?? 0,
            expires_at: data.session.expires_at ?? null,
            user: mapped,
          });
          setUser(mapped);
          await loadMembership(data.user.id);
        }
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error(String(err)) };
      }
    },
    [mock, loadMembership]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (mock) {
        return { error: null };
      }
      try {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) return { error: new Error(error.message) };
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error(String(err)) };
      }
    },
    [mock]
  );

  const signOut = useCallback(async () => {
    if (mock) {
      setUser(null);
      setSession(null);
      setMembership(null);
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Sign out failed", err);
    } finally {
      setUser(null);
      setSession(null);
      setMembership(null);
    }
  }, [mock]);

  const resetPassword = useCallback(
    async (email: string) => {
      if (mock) return { error: null };
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) return { error: new Error(error.message) };
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error(String(err)) };
      }
    },
    [mock]
  );

  const refreshSession = useCallback(async () => {
    if (mock) return;
    try {
      const { data, error } = await supabase.auth.refreshSession();
      if (error) throw error;
      if (data.session) {
        setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_in: data.session.expires_in ?? 0,
          expires_at: data.session.expires_at ?? null,
          user: mapSupabaseUser(data.session.user),
        });
      }
    } catch (err) {
      console.error("Session refresh failed", err);
    }
  }, [mock]);

  const value: AuthContextType = {
    user,
    session,
    loading,
    isAuthenticated: !!user && !loading,
    isMock: mock,
    membership,
    signIn,
    signUp,
    signOut,
    resetPassword,
    refreshSession,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mapSupabaseUser(supabaseUser: any): AuthUser {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email ?? null,
    user_metadata: supabaseUser.user_metadata ?? {},
    app_metadata: supabaseUser.app_metadata ?? {},
    role: supabaseUser.role ?? "authenticated",
    created_at: supabaseUser.created_at ?? new Date().toISOString(),
    updated_at: supabaseUser.updated_at ?? new Date().toISOString(),
  };
}
