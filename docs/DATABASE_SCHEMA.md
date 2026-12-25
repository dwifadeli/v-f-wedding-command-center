# Database Schema

## Design Principles

- UUID primary keys
- Foreign key constraints with `ON DELETE CASCADE` / `SET NULL`
- `timestamptz` for all audit timestamps
- `created_at`, `updated_at`, `created_by`, `updated_by` on all tables
- Soft deletion (`deleted_at`) where appropriate
- Monetary values stored as integers (IDR) — no floating-point
- All wedding tables support workspace isolation via `workspace_id`

## Tables

| Table | Purpose |
|-------|---------|
| `profiles` | Extends `auth.users` with profile info |
| `workspaces` | Wedding preparation workspaces |
| `workspace_members` | User memberships + roles (OWNER/EDITOR/VIEWER) |
| `workspace_settings` | Per-workspace configuration |
| `timeline_tasks` | Wedding preparation tasks |
| `checklist_items` | Checklist items |
| `budget_categories` | Budget categories |
| `budget_transactions` | Budget transactions |
| `payments` | Payment records |
| `vendors` | Wedding vendors |
| `vendor_contacts` | Vendor contact people |
| `guests` | Guest list |
| `invitations` | Invitations with tokens |
| `rsvps` | RSVP records |
| `documents` | Administrative documents |
| `seserahan_items` | Seserahan items |
| `hantaran_items` | Hantaran items |
| `catering_estimates` | Catering estimates |
| `moodboard_collections` | Moodboard collections |
| `attachments` | Polymorphic file attachments |
| `vendor_questions` | Questions for vendors |
| `wo_meeting_notes` | Wedding Organizer meeting notes |
| `activity_history` | Centralized audit log |
| `notifications` | In-app notifications |
| `app_settings` | Application settings |

## Storage Buckets

All private: `moodboard`, `vendor-invoices`, `payment-receipts`,
`contracts`, `admin-documents`, `wedding-photos`, `attachments`.

## RLS Policies

All tables have RLS enabled. Policies enforce workspace membership through
`workspace_members`. See `supabase/migrations/001_initial_schema.sql`.

## Audit Triggers

`record_activity_history()` fires on INSERT/UPDATE/DELETE for all tables
(except `activity_history`, `notifications`, `app_settings`, `profiles`).
Soft-delete restores are logged as `RESTORE` actions.

## Migrations

- `001_initial_schema.sql` — core tables + RLS + indexes
- `002_storage_buckets.sql` — storage buckets + policies
- `003_audit_triggers.sql` — audit logging + soft-delete triggers

## Monetary Values

All money stored as integer IDR (cents equivalent). Example: `50000000` =
50,000,000 IDR. Never use `float`/`real`/`double precision` for financial
data.
