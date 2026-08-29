# Channel Trial Baseline Audit

Date: 2026-08-28

## Repository Baseline

- Repository: `watsonbkeel/vod`
- Branch: `codex/channel-trial-v02`
- HEAD: `9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd`
- Base branch: `main`
- Source worktree: `/root/vod/vod`
- Isolated worktree: `/root/vod/vod-channel-trial`

The source worktree contains many uncommitted user and prior-development changes. The isolated worktree was created directly from HEAD and does not include those uncommitted changes.

## Verification

All command output is stored under `docs/channel-trial/verification/baseline/`.

| Command | Result |
| --- | --- |
| `npm ci --no-audit --no-fund` | Passed |
| `npx prisma format` | Passed; formatting-only changes in the isolated worktree |
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm test` | Passed; 18 tests |
| `npm run lint` | Passed |
| `npm run build` | Blocked by environment |

## Build Blocker

The build compiled successfully and completed TypeScript checking. During static page generation, the current isolated worktree attempted to connect to the default PostgreSQL endpoint `::1:5432` and failed with Prisma `P1001 DatabaseNotReachable`.

This is an environment/configuration failure, not a TypeScript, route compilation, or migration failure. No production database was accessed and no migration was run.

Before the final pre-deployment verification, provide or provision an isolated test PostgreSQL database. Do not point the worktree at the production database for baseline or integration tests.

## Initial Risk Decision

There is no evidence of a destructive code or schema change in the current baseline. Development can remain isolated, but full build and database transaction verification must wait for a non-production test database.
