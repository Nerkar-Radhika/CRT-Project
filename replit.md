# Boutique Manager — Ladies Tailor Management System

A full-stack management app for Indian ladies' boutiques: customer records, blouse measurements, design catalogue, order tracking, and WhatsApp notifications.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000, proxied at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string; `SESSION_SECRET` — JWT signing secret
- Optional env: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` — WhatsApp notifications (gracefully skipped if absent)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + Tailwind CSS + shadcn/ui + React Query
- API: Express 5, JWT auth (stored as `tailor_token` in localStorage)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → `lib/api-client-react` hooks + `lib/api-zod` schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — Drizzle schema (owners, customers, measurements, designs, orders)
- `lib/api-spec/openapi.yaml` — API contract (source of truth for codegen)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod validators (do not edit)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/tailor-app/src/pages/` — React pages (login, dashboard, customers, orders, designs, settings)
- `artifacts/tailor-app/src/components/` — Layout, MeasurementForm, shadcn/ui components

## Architecture decisions

- **Contract-first API**: OpenAPI spec is the single source of truth; all hooks/validators are generated via Orval. Never hand-edit `lib/api-client-react` or `lib/api-zod`.
- **Date columns as `text`**: Drizzle's `date({mode:"string"})` column type has a TS inference quirk in v0.45 that causes insert type errors. Use `text()` for date-only columns and validate format in application code.
- **Orval `format: date` → `zod.coerce.date()`**: In the OpenAPI spec, using `format: date` on a request body field causes Orval to emit `zod.coerce.date()`, making the inferred TypeScript type `Date` instead of `string`. Use plain `type: string` with a description instead for input schemas.
- **Numeric columns**: Drizzle returns `numeric`/`decimal` columns as strings from PostgreSQL. All route handlers wrap with `Number()` before returning to clients.
- **Image uploads**: Outside the OpenAPI spec (multer multipart). Upload at `POST /api/uploads/image`, served at `GET /api/uploads/files/:filename`.

## Product

- **Dashboard**: Revenue chart (monthly), order status breakdown, key metrics (total customers, pending/ready orders, today's revenue)
- **Customers**: Add new customer with WhatsApp number, detect returning customers, view full history
- **Measurements**: Indian blouse measurement form (Apex Point, Front/Back Neck Depth, bust, waist, hip, sleeve, pattern style)
- **Design Catalogue**: Upload blouse designs with images, pattern style tags
- **Orders**: Create orders with design + measurement selection, auto-calculated Balance Due, status workflow (Pending → InProgress → Ready → Delivered)
- **WhatsApp**: Auto-notify customer when order is Ready via Twilio (requires Twilio env vars)

## User preferences

_None recorded yet._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `lib/api-spec/openapi.yaml`
- Always run `pnpm --filter @workspace/db run push` after editing `lib/db/src/schema/`
- Default admin credentials: `admin` / `admin123`
- Do not use `format: date` on OpenAPI request body fields — use `type: string` + description instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
