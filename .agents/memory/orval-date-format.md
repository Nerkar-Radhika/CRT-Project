---
name: Orval date format quirk
description: Using format:date on OpenAPI request body fields causes Orval to emit zod.coerce.date(), making the TS type Date instead of string.
---

In the OpenAPI spec, if a request body field has `format: date`, Orval generates `zod.coerce.date()` for it. This makes `zod.infer<typeof Schema>` give `Date` instead of `string`, which then breaks Drizzle `text()` or `date({mode:"string"})` column inserts.

**Why:** Orval follows the OpenAPI spec strictly — `format: date` implies a date object, not a raw string.

**How to apply:** For any request body field that should remain a `string` in TypeScript (e.g. delivery dates you store as YYYY-MM-DD text), use `type: string` with a `description: "YYYY-MM-DD format"` comment instead of `format: date`. Reserve `format: date` only for response fields where the caller needs coercion.
