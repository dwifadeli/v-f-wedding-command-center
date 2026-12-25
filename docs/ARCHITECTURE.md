# Architecture

## Overview

V + F | Wedding Command Center is a single-page application (SPA) built with
React 19, TypeScript, and Vite. It uses Supabase as the backend (PostgreSQL,
Authentication, Storage, Realtime) and is deployed to Cloudflare Pages.

## Architecture Diagram (text)

```
Browser (React SPA)
    |
    | HTTPS (VITE_ public config only)
    v
Supabase Client
    |
    |-- Auth (Supabase Auth)
    |-- Database (PostgreSQL + RLS)
    |-- Storage (private buckets + signed URLs)
    |-- Realtime (postgres_changes)
    v
Supabase Cloud (free tier)
```

## Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| `config/env.ts` | Zod-based environment validation; mock-mode detection |
| `lib/supabase/client.ts` | Supabase client (real or mock) |
| `lib/security/roles.ts` | RBAC: OWNER / EDITOR / VIEWER |
| `lib/security/activity-log.ts` | Centralized audit logging |
| `lib/storage/service.ts` | File upload / download / signed URLs |
| `lib/realtime/subscription.ts` | Realtime subscription lifecycle manager |
| `features/auth/auth-provider.tsx` | Auth context + session management |
| `features/auth/protected-route.tsx` | Route protection by role |
| `features/dashboard/shell.tsx` | App shell (sidebar + outlet) |
| `features/dashboard/status-page.tsx` | System status / configuration check |

## Security Boundaries

1. **Frontend** sees only `VITE_` public keys. Service-role and secret keys are
   never bundled.
2. **RLS** enforces workspace membership at the database level. Frontend role
   checks are UI-only, not a security boundary.
3. **Audit logging** is database-side (triggers) so clients cannot falsify
   history.
4. **Storage** buckets are private by default; downloads use signed URLs.

## Mock Mode

When `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` are absent in
non-production, the app runs in mock mode with synthetic data. A banner
displays "[MOCK]" and a one-time toast warns the user. Production builds must
never silently fall back to mock authentication.

## Data Flow

1. User opens app → `AuthProvider` checks session
2. If no session → login page
3. If session → `ProtectedRoute` checks role → `DashboardShell` + route outlet
4. Data mutations → Supabase → RLS check → DB trigger → `activity_history`
5. Realtime → `postgres_changes` → `RealtimeManager` → TanStack Query cache update
