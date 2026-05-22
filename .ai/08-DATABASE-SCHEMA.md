# DATABASE SCHEMA NOTES

**Last updated:** 2026-05-23 01:35 UTC

---

## Architecture

- App data lives in Supabase/Postgres.
- Auth identity is bridged from legacy database where required.
- App role/access is handled locally and should not overwrite legacy auth identity records.

## Relevant Tables / Data Domains

| Domain | Purpose | Notes |
|--------|---------|-------|
| `queues` | Visitor queue records | `queueDate` used for dynamic year filter |
| `services` | PST service definitions | Managed by SUPERADMIN route |
| `display_videos` | Queue-display video playlist | Public display refreshes playlist |
| `service_ratings` | Visitor service feedback | Public form writes ratings |
| WA Bot config table | External API configuration | API keys must be encrypted/masked |
| App role/access tables | Authorization bridge | Keep separate from legacy auth identity |

## Current Verified Data-Driven Behaviors

- Year dropdowns call `getQueueYears()` and only show years that exist in queue data.
- Staff names are sourced from legacy/employee data where available instead of placeholder auth metadata.
- Public queue display supports year/period/staff filters.

## Safety Notes

- Do not overwrite `.env` files. Read operations mask secrets; use targeted patches only.
- Do not copy real secrets into `.ai` or docs.
- Supabase REST writes need explicit timestamp handling when NOT NULL columns require updates.
