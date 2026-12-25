# Supabase Setup

## Prerequisites

A free Supabase account at https://supabase.com (free tier is permanent).

## 1. Create a project

1. Log in to Supabase.
2. Click "New project".
3. Choose organization, enter project name (e.g. `v-f-wedding`).
4. Set a database password (save it securely — you will not see it again).
5. Select a region close to you.
6. Wait for provisioning (~1-2 minutes).

## 2. Get your public credentials

1. Go to Project Settings → API.
2. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Project API key** (anon/public) → `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Add these to `.env.local` (never commit real values).

## 3. Apply migrations

Using the Supabase CLI (recommended):

```bash
# Install Supabase CLI
npm install -g supabase

# Link your project
supabase login
supabase link --project-ref <your-project-ref>

# Push migrations
supabase migration push
```

Or apply manually via the Supabase SQL Editor:

1. Go to SQL Editor in the Supabase dashboard.
2. Paste the contents of `supabase/migrations/001_initial_schema.sql`.
3. Run it.
4. Repeat for `002_storage_buckets.sql` and `003_audit_triggers.sql`.

## 4. Configure Authentication

1. Go to Authentication → Settings.
2. Set **Site URL** to `http://localhost:5173` (development) or your
   Cloudflare Pages URL (production).
3. Add redirect URLs:
   - `http://localhost:5173`
   - `https://<your-project>.pages.dev`
4. **Disable public registration** (email invitations only). Under
   Authentication → Settings, turn off "Enable email signups".
5. Invite users manually via Authentication → Users → Add user.

## 5. Configure Storage

Storage buckets are created by migration `002_storage_buckets.sql`.

1. Go to Storage in the Supabase dashboard.
2. Verify buckets exist: `moodboard`, `vendor-invoices`, `payment-receipts`,
   `contracts`, `admin-documents`, `wedding-photos`, `attachments`.
3. All buckets are **private** (not public).
4. RLS policies on `storage.objects` enforce workspace-member access.

## 6. Configure Realtime

1. Go to Realtime → Settings.
2. Ensure Realtime is enabled.
3. Enable tables for replication (or rely on the `postgres_changes` filter
   on `workspace_id` which is handled by the application layer).

## 7. Row Level Security

RLS is enabled on all tables by migration `001_initial_schema.sql`. Policies
enforce workspace membership via `workspace_members`.

Verify in the Supabase dashboard under Table Editor → each table → RLS.

## Credential Rotation

1. Generate new keys in Supabase Project Settings → API.
2. Update `.env.local` / Cloudflare Pages environment variables.
3. Rotate service-role keys separately (never in frontend).
4. Old keys remain valid until revoked — rotate during a maintenance window.

## Backing Up Data

Use Supabase's built-in backups (free tier includes point-in-time recovery
limits) or use `pg_dump` via `SUPABASE_DB_URL`:

```bash
pg_dump "$SUPABASE_DB_URL" > backup_$(date +%F).sql
```

Never store backups containing secrets in version control.
