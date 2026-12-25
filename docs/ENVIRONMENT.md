# Environment Configuration

## Environment Variable Contract

### Public (frontend-safe, `VITE_` prefixed)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_APP_NAME` | Application name | `V + F | Wedding Command Center` |
| `VITE_APP_ENV` | Environment: `development` \| `production` \| `test` | `development` |
| `VITE_APP_URL` | Application URL | `http://localhost:5173` |
| `VITE_SUPABASE_URL` | Supabase project URL | `https://proj.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon (publishable) key | `pub-...` |
| `VITE_ENABLE_REALTIME` | Enable Realtime | `true` |
| `VITE_ENABLE_ACTIVITY_LOG` | Enable activity logging | `true` |
| `VITE_ENABLE_FILE_UPLOAD` | Enable file uploads | `true` |
| `VITE_MAX_UPLOAD_SIZE_MB` | Max upload size in MB | `10` |
| `VITE_ENABLE_ANALYTICS` | Enable analytics (optional) | `false` |
| `VITE_ENABLE_DEBUG_MODE` | Enable debug mode | `true` |

### Server-only (privileged — NEVER in frontend)

| Variable | Description | Example |
|----------|-------------|---------|
| `SUPABASE_SECRET_KEY` | Supabase secret key | `supabase_secret_...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key | `service_role_...` |
| `SUPABASE_DB_URL` | Direct PostgreSQL connection string | `postgresql://...` |

### Deployment

| Variable | Description | Example |
|----------|-------------|---------|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID | `...` |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | Pages project name | `v-f-wedding-command-center` |

## Files

- `.env.example` — full template (copy to `.env.local`)
- `.env.development.example` — development template
- `.env.production.example` — production template
- `.gitignore` — excludes all `.env.*` local files
- `src/config/env.ts` — Zod validation + mock-mode logic

## Validation

`validateEnv()` checks:
- Required fields present
- URL formats valid
- Booleans parsed from `"true"`/`"false"`
- Integers parsed (e.g. `VITE_MAX_UPLOAD_SIZE_MB`)

Errors list failing field paths but never expose secret values.

## Mock Mode

When `VITE_SUPABASE_URL` or `VITE_SUPABASE_PUBLISHABLE_KEY` is missing in
non-production, `isMockMode()` returns `true`. The app uses synthetic data.
A banner and toast notify the user.

Production builds without credentials are **not** mock mode — they fail safely.

## Cloudflare Pages Setup

Set public variables in the Pages dashboard (Settings → Environment variables).
Set server-only variables as **secrets** in the same dashboard. Never add them
to `.env.example` with real values.
