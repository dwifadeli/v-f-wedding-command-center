# Deployment — Cloudflare Pages

## Overview

The application is a static SPA deployed to Cloudflare Pages on the free
tier. No custom domain is required — the default `<project>.pages.dev`
subdomain is used.

## Prerequisites

1. GitHub repository
2. Cloudflare account (free)
3. Supabase project configured (see `docs/SUPABASE_SETUP.md`)

## 1. Connect GitHub to Cloudflare Pages

1. Log in to Cloudflare.
2. Go to Workers & Pages → Create application → Pages.
3. Connect your GitHub account and select the `v-f-wedding-command-center` repo.
4. Set the production branch to `main`.

## 2. Configure Build Settings

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (or blank) |

## 3. Environment Variables

In the Cloudflare Pages dashboard (Settings → Environment variables):

### Production variables (visible in builds)

```
VITE_APP_NAME=V + F | Wedding Command Center
VITE_APP_ENV=production
VITE_APP_URL=https://<your-project>.pages.dev
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-anon-key>
VITE_ENABLE_REALTIME=true
VITE_ENABLE_ACTIVITY_LOG=true
VITE_ENABLE_FILE_UPLOAD=true
VITE_MAX_UPLOAD_SIZE_MB=10
```

### Secrets (privileged — never in browser)

Add as encrypted secrets via the dashboard:
- `SUPABASE_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_DB_URL`

These are **not** bundled into the frontend.

## 4. SPA Routing Fallback

The file `public/_redirects` contains:

```
/*    /index.html   200
```

This ensures all routes fall back to `index.html` for client-side routing.

## 5. Deploy

1. Push to `main`.
2. Cloudflare Pages auto-deploys on every push.
3. Preview deployments are created for pull requests.

## 6. Validate Deployment

1. Visit `https://<your-project>.pages.dev`.
2. Confirm the app loads and redirects to `/login`.
3. Confirm no secret values appear in the page source.
4. Check the browser console for mixed-content or CORS errors.

## 7. No Cloudflare Workers

This application does not use Cloudflare Workers. All backend logic runs in
Supabase. If privileged server-side operations are needed later, a secure
server-side boundary can be added without exposing service-role keys to the
browser.
