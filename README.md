# V + F | Wedding Command Center

Premium wedding management application infrastructure foundation.

Built for Fadeli and Vivi to manage their wedding preparation.

## Status

This is **Phase 1: Infrastructure & Ecosystem Setup**. The full wedding dashboard
is NOT included in this release. The foundation is ready for Master Prompt 02
(business dashboard implementation).

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| UI Components | shadcn/ui (Radix UI), Lucide React |
| Routing | React Router |
| Forms | React Hook Form + Zod |
| State/Query | TanStack Query |
| Backend | Supabase (PostgreSQL, Auth, Storage, Realtime) |
| Deployment | Cloudflare Pages (free tier) |
| CI | GitHub Actions |
| Testing | Vitest, React Testing Library, Playwright |

## Project Structure

```
src/
  app/                    # App shell
  components/
    ui/                   # shadcn/ui base components
    layout/               # Layout components
    shared/               # Shared UI (loading, etc.)
  features/
    auth/                 # Authentication (provider, forms, protected routes)
    dashboard/            # Status page, shell, not-found
    (timeline, budget, checklist, guests, vendors, documents, attachments,
     moodboard, catering, activity - stubs for Phase 2)
  hooks/
  lib/
    supabase/             # Supabase client, types, mock client
    security/             # RBAC, activity logging, error boundary, mock service
    storage/              # Storage service
    realtime/             # Realtime subscription layer
  config/                 # Environment validation (Zod)
  providers/              # AppProvider (Query + Auth + Theme)
  routes/
  services/
  types/
  styles/
supabase/
  config.toml             # Local Supabase config
  migrations/
    001_initial_schema.sql
    002_storage_buckets.sql
    003_audit_triggers.sql
  seed/
  tests/
tests/
  unit/                   # Vitest unit tests
  integration/
  e2e/                    # Playwright E2E tests
docs/
  ARCHITECTURE.md
  ENVIRONMENT.md
  SUPABASE_SETUP.md
  DEPLOYMENT.md
  SECURITY.md
  DATABASE_SCHEMA.md
  TESTING.md
```

## Quick Start

### 1. Clone and install

```bash
npm install
```

### 2. Configure environment

Copy the example files and fill in your own Supabase credentials:

```bash
cp .env.example .env.local
cp .env.development.example .env.development.local
```

Edit `.env.local` with your Supabase project URL and publishable key.

**Never commit `.env.local` — it contains privileged credentials.**

### 3. Run in mock mode (no credentials required)

```bash
npm run dev
```

The app runs in mock mode with synthetic data. A banner warns that mock mode
is active — this is **not** production authentication.

### 4. Run tests

```bash
npm test          # Unit tests (Vitest)
npm run typecheck # TypeScript check
npm run build     # Production build
```

### 5. Deploy to Cloudflare Pages

See `docs/DEPLOYMENT.md`.

## Security

- No real credentials are stored in the repository.
- `.env` files are gitignored.
- Supabase service-role keys are never exposed to the browser.
- Row Level Security (RLS) is enforced on all database tables.
- Audit logging is database-side to prevent falsification.

See `docs/SECURITY.md`.

## Documentation

| Document | Purpose |
|----------|---------|
| `docs/ARCHITECTURE.md` | System architecture |
| `docs/ENVIRONMENT.md` | Environment variable configuration |
| `docs/SUPABASE_SETUP.md` | Creating and configuring Supabase |
| `docs/DEPLOYMENT.md` | Cloudflare Pages deployment |
| `docs/SECURITY.md` | Security model and RLS |
| `docs/DATABASE_SCHEMA.md` | Database schema reference |
| `docs/TESTING.md` | Testing strategy |

## Definition of Done (Phase 1)

- [x] Project builds successfully
- [x] TypeScript checks pass
- [x] Environment validation works
- [x] Mock mode works
- [x] Authentication integration implemented
- [x] Database migrations exist
- [x] RLS policies implemented
- [x] Storage policies exist
- [x] Realtime infrastructure prepared
- [x] Deployment configuration complete
- [x] Security tests present
- [x] Documentation complete
- [x] No secrets committed

## Next Steps (Master Prompt 02)

Implement the business dashboard:
- Timeline tasks management
- Budget tracking
- Guest list & RSVPs
- Vendor management
- Moodboard
- Documents & attachments
- Activity feed

## License

Private — Fadeli & Vivi wedding use.
