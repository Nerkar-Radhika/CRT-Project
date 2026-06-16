---
name: Drizzle date column typing
description: Drizzle 0.45 date({mode:"string"}) has a TS inference bug on insert types; use text() for date-only columns.
---

In Drizzle ORM 0.45, `date("col", { mode: "string" })` columns can fail insert type inference — TypeScript may report the insert type expects `string` but a `Date | undefined` is inferred elsewhere. The workaround is to use `text("col")` for date-only storage columns and validate the YYYY-MM-DD format in application code.

**Why:** Drizzle 0.45 type inference for `date` columns with `mode: "string"` is buggy; at runtime the value is always stored as a string anyway.

**How to apply:** Replace `date("col", { mode: "string" })` with `text("col")` in schema. After pushing the schema change, no data migration is needed since Postgres stores both as strings on the wire.
