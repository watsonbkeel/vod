# Channel Trial Integration Audit

Date: 2026-08-28

## Scope

This audit covers the current HEAD of `watsonbkeel/vod`. The channel-trial handoff package is not present in the repository and is not treated as source code. The three supplied documents under `content/` are requirements and operational references only.

## Current HEAD and Existing Updates

Current HEAD is `9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd` (`Improve media fallback and homework grading`), and `origin/main` points to the same commit.

The repository history and README show that the current MVP already includes:

- Database-backed home, course, lesson, enrollment-by-entitlement, and learning pages.
- Phone/password and SMS-adjacent account flows.
- Admin authentication, course/lesson CRUD, user management, grants, orders, and content editing.
- Tencent COS browser upload and private playback URL generation.
- Local/mock media support plus media relay/fallback support.
- Weifutong WeChat/Alipay order creation, callback signature verification, query fallback, and entitlement creation.
- Homework submission and asynchronous AI grading.
- Student showcase and image ingestion features.
- Standalone production deployment and backup/restore scripts.

The source worktree also has uncommitted changes and untracked files. Those changes were deliberately excluded from the isolated worktree and will not be overwritten.

## Existing Payment and Entitlement Chain

### Online order creation

`src/app/api/orders/route.ts`:

1. Requires the existing user session.
2. Accepts `courseId` and `channel` (`wechat` or `alipay`).
3. Requires a published course.
4. Creates a pending `Order`.
5. Creates a Weifutong order or local mock payment.

There is currently no offering, trial registration, or attribution field.

### Weifutong callback

`src/app/api/payments/weifutong/notify/route.ts`:

1. Parses and verifies the callback.
2. Loads the order by merchant order number.
3. Verifies merchant, amount, currency, and paid state.
4. In a transaction, marks the order paid and calls `ensurePurchaseEntitlement`.
5. Treats a repeated callback as processed without creating another entitlement.

### Order status query

`src/app/api/orders/[orderId]/route.ts` can query Weifutong for a pending order and performs the same paid-order and entitlement update path. This path must also invoke the new enrollment service when optional offering data exists.

### Mock payment

`src/app/api/orders/[orderId]/mock-pay/route.ts` marks a pending order paid and calls `ensurePurchaseEntitlement` in a transaction. It must remain compatible with its current local-only behavior while gaining the same optional enrollment hook.

### Entitlements

`src/lib/entitlements.ts` contains `ensurePurchaseEntitlement`, which extends an existing active purchase entitlement. That behavior is existing business behavior and must not be changed. Enrollment logic should wrap or accompany it rather than replace it.

## Existing Admin and Security Patterns

- Admin pages call `requireAdminSession()`.
- Admin APIs use `getAdminSession()` or `requireAdminSession()`.
- User sessions use the existing cookie/session helpers.
- No channel-trial admin navigation or feature flag currently exists.
- No SMTP abstraction or mail dependency currently exists in `package.json`.

New public routes must not assume a user login. New admin routes must use the existing admin session. Feature flags must be server-side and default to disabled.

## Planned Additive Boundaries

New domain code should be isolated under `src/lib/channel-trial/`, with small modules for:

- Feature flags and public/admin gating.
- Secure opaque tokens and invite attribution.
- Capacity calculations and transactional registration.
- Trial observations and classroom state.
- Course offerings, enrollment, and paid-order reconciliation.
- Report aggregation, PII filtering, and SMTP delivery.

The existing order route, Weifutong callback, order status query, and mock-pay route are the highest-risk integration points.

## Database Migration Risks

The current schema has only `User`, `AdminUser`, `Course`, `Lesson`, `Order`, `CourseEntitlement`, payment callback logs, progress, homework, and media entities. It has no class, child-registration, channel, invitation, observation, report, or email log tables.

The migration should be additive:

- Add new tables for channels, invite links, themes, sessions, registrations, observations, offerings, enrollments, reports, email delivery logs, and the minimum admin audit log.
- Add nullable relations and snapshot fields to `Order`.
- Preserve all existing tables, columns, orders, users, courses, entitlements, and media.
- Use non-cascading or `SetNull` behavior for historical order and registration references where appropriate.
- If `PaymentChannel` gains `manual`, audit every channel switch and keep public order creation restricted to `wechat` and `alipay`.

No migration has been created or applied in this worktree.

## Compatibility and Feature Switches

Required server-side defaults:

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

With both flags disabled:

- Existing public courses, login, orders, payment callbacks, entitlements, learning, homework, media, and admin pages must behave as before.
- New public trial routes must return a disabled/404 response.
- New admin navigation and actions must remain hidden or inaccessible.

The public flag must be independently disableable so a trial incident does not require disabling class or internal operations.

## Conflicts and Mitigation

| Area | Risk | Mitigation |
| --- | --- | --- |
| `Order` schema and routes | Optional fields could change old order payloads or payment behavior | Keep old fields and request body valid; add nullable fields and branch only when offering data exists |
| Entitlement creation | Existing helper extends active entitlements | Call it unchanged; add enrollment idempotency beside it |
| Payment callback retries | Duplicate callbacks could duplicate enrollment | Unique order/enrollment constraints plus transaction-safe reconciliation |
| Admin navigation | New pages could expose disabled functionality | Gate navigation and every action/API server-side |
| Capacity | Frontend-only checks can oversell | Check and reserve inside a database transaction |
| PII in reports | Child and parent details could leak to partner email | Build a public-summary projection and reject PII before sending |
| SMTP failure | Reporting failure could affect signup/payment | Persist delivery failure and return a retryable error without rolling back business data |
| New enum value | Existing switches may reject `manual` | Audit all switches and keep manual creation admin-only |
| Build environment | Dynamic pages require database access at build time | Use an isolated test PostgreSQL database; never use production for validation |

## Implementation Stages

1. P0-A: additive schema, feature flags, offerings, enrollment domain service, and paid-order reconciliation tests.
2. P0-B: trial themes/sessions, public no-login registration, tokens, capacity transactions, success/manage pages.
3. P0-C: channel and invite-link attribution, six seeded first-round links, click/source snapshots, and admin CRM.
4. P0-D: classroom four-node observation workflow, report snapshots, PII-safe HTML preview, SMTP delivery logs.
5. Pre-release: isolated database migration rehearsal, old-flow regression, feature-off regression, full business acceptance, rollback runbook.
6. Production: stop and request explicit approval before migration, application deployment, or enabling either flag.

## Required Configuration Before Final Acceptance

The business documents leave these values intentionally open and they must be entered before a real trial is enabled:

- First trial date, start/end time, and registration deadline.
- Venue details, room display policy, `venueCapacity`, and observer capacity.
- Actual existing course slug for the first formal game class.
- First and subsequent `CourseOffering` schedule, location, capacity, and late-enrollment policy.
- Watson report recipient, SMTP sender/credentials, and WeChat contact/QR configuration.
- Final public feature-flag values.

At this stage, the only technical blocker is an isolated non-production PostgreSQL connection for build and transaction tests. Production secrets are not required for code development and must not be copied into the worktree.
