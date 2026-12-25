# Security

## Credential Management

- **Never** hardcode credentials.
- **Never** commit `.env` files with real values.
- **Never** expose service-role keys to the browser.
- `VITE_` prefixed variables are bundled into the frontend; all others are
  server-only.
- Error messages never include secret values.

## Roles

| Role | Permissions |
|------|-------------|
| OWNER | Full workspace access, manage members, delete workspace |
| EDITOR | Create/update/delete operational data |
| VIEWER | Read-only access |

Additional roles can be added by extending `ROLE_PERMISSIONS` in
`src/lib/security/roles.ts`.

## Row Level Security (RLS)

RLS is enabled on **all** application tables. Policies enforce workspace
membership:

- SELECT: any workspace member
- INSERT/UPDATE/DELETE: OWNER or EDITOR (workspace_members table: OWNER only)

Frontend role checks are UI conveniences only — the database is the
authoritative security boundary.

## Storage

All storage buckets are **private**. Uploads require authentication. Downloads
use signed URLs (1-hour expiry). Administrative documents are never exposed
through public URLs.

## Audit Logging

All data mutations (CREATE, UPDATE, DELETE, RESTORE, UPLOAD, REMOVE_ATTACHMENT)
are recorded in `activity_history` via database triggers. Audit records never
contain passwords, tokens, or secrets.

## Security Tests

`tests/unit/workspace-isolation.test.ts` proves that:
- Users cannot access another workspace's records.
- Unknown users cannot access any workspace.
- VIEWER/EDITOR cannot perform OWNER-only operations.

## Production Onboarding

Public registration is disabled. Authorized users are invited manually by the
workspace owner. No fake production accounts are created.
