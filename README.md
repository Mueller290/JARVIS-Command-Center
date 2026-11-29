# JARVIS Command Center

A dark, responsive command workspace for the planned Aliyah Mueller Enterprises operating environment.

## Current development status

The `codex/jarvis-five-systems` branch contains the first interactive five-system workspace increment:

- **Business HQ** — capture division, project, task, and priority records.
- **Financial Command** — capture financial planning notes and distinguish planned items from verified records.
- **Website Command** — maintain a working inventory of digital properties and website issues.
- **Company Knowledge** — capture company reference notes and operating policies.
- **Approval Center** — record action requests for owner review.

The interface preserves the existing JARVIS dark/cyan visual direction. The owner sign-in foundation uses Supabase Auth magic links, cookie-backed server sessions, and a server-side email allowlist. The five-system records still save in browser local storage only; cloud data sync is not yet connected. Without Supabase environment variables, the app intentionally opens in a clearly labeled local preview mode.

## Supabase database

The database migrations are cumulative and intended for a fresh project:

1. Review and apply `supabase/migrations/0001_initial_schema.sql`.
2. Review and apply `supabase/migrations/0002_five_systems.sql`.

The second migration adds owner-scoped tables for projects, tasks, financial entries, website properties, and company knowledge, plus approval scope/expiry/consumption fields. Row-level security is enabled.

The live JARVIS Supabase project currently has its initial owner-scoped schema migrations recorded. The five-system migration in this branch has not been applied to that live project. Do not apply it until it has been reviewed against the live schema. Authentication is implemented in this branch, but the five-system UI is not yet connected to cloud tables.

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Next.js. Set these environment variables in `.env.local` and in the eventual hosting provider's server/build environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the project-specific publishable key is prefilled in `.env.example`)
- `JARVIS_OWNER_EMAIL` (the one authorized owner email; keep this server-only and do not prefix it with `NEXT_PUBLIC_`)

In Supabase Dashboard → Authentication → URL Configuration, set the Site URL to your app's current origin and add `http://localhost:3000/auth/callback` to Redirect URLs for local testing. Add the exact deployed callback URL once the hosting domain is selected. Email sign-in is the only provider this setup needs. The sign-in endpoint checks the configured owner email server-side and sends a magic link only to that address; account creation is disabled in the app. Create/invite the owner account in Supabase first and disable public sign-ups in Auth settings. The Supabase publishable key is intended for client use; never put a service-role or secret key in this file. Never place service-role keys or AI provider secrets in browser code or commit `.env.local`.

## Safety and company boundaries

- The planned company blueprint is not proof that the LLC has been legally formed, a service is licensed, a domain is registered, or revenue has been earned.
- Crowned by Grace Photography remains completely separate from the parent-company structure and consolidated reporting.
- Financial goals and planning allocations are not actual revenue, profit, or cash.
- The Approval Center currently records requests only. An approval row is not permission to execute an external action. Any future executor must independently verify a fresh, unexpired, action-scoped approval server-side immediately before execution and record the result.
- Do not store protected health information in this general-purpose workspace. Any clinical workflow needs a separately designed compliant system.
- No paid services, purchases, legal filings, production publishing, DNS changes, or external commitments are authorized by this code change.

## Not yet complete

- Live UI/database sync for the five operating systems.
- Server-side approval enforcement and external action execution.
- Company Knowledge retrieval integrated into an AI assistant.
- Live website monitoring, analytics, and opportunity discovery.
- Full financial ledger/reporting and reconciliation.
- Automated functional/browser tests and deployment. CI type-check/build must pass after the authentication changes.

Do not treat this development increment as production-ready until these items are implemented and tested.
