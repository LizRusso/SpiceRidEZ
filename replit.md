# Isle Ride — Grenada

A mobile ride-sharing preview for Grenada, with rider booking and driver trip workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/isle-ride run dev` — managed Expo mobile workflow
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

The initial release is a local-device preview, not a live transport service. Rider and driver roles share locally persisted trip state on the same device. There is no real dispatch, identity verification, payment processing, or payout service yet. Do not present indicative fares as approved commercial rates.

## User preferences

- Launch market: Grenada; both rider and driver experiences.
- Languages: English, German, Chinese, French, and Spanish.
- Requested payments: cash, cards, bank transfers, and direct bank-account charges.
- Both the business and receiving bank account are based in Grenada; validate merchant eligibility before integrating electronic payments.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
