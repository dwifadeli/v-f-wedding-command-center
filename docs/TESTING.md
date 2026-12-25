# Testing

## Test Strategy

| Layer | Tool | Purpose |
|-------|------|---------|
| Unit | Vitest | Environment validation, RBAC, workspace isolation |
| Component | React Testing Library | UI component behavior |
| E2E | Playwright | Browser-level flows (mock mode) |

## Running Tests

```bash
npm test          # Unit tests (Vitest)
npm run test:e2e  # E2E tests (Playwright, requires dev server)
npm run typecheck # TypeScript
npm run build     # Production build validation
```

## Test Files

- `tests/unit/env.test.ts` — Environment validation (30 assertions)
- `tests/unit/roles.test.ts` — Role-based access control
- `tests/unit/workspace-isolation.test.ts` — Security: cross-workspace access blocked
- `tests/e2e/mock-mode.spec.ts` — E2E: login, redirect, no secret exposure

## Security Test (workspace isolation)

`tests/unit/workspace-isolation.test.ts` verifies:
- user-1 cannot read workspace-b records
- user-2 cannot read workspace-a records
- unknown users cannot access any workspace
- VIEWER/EDITOR cannot perform OWNER-only operations
- Non-existent workspace access returns false

## What is NOT tested against live services

Integration tests against a live Supabase project are **not** claimed unless
they actually ran against a live service. All integration points are validated
via mock mode or unit tests with mocked Supabase clients.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every push/PR:
1. TypeScript typecheck
2. ESLint
3. Unit tests
4. Production build
5. Secret scan (no committed credentials)
