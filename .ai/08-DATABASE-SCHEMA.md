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


## 2026-05-23 06:35 UTC — Employee Identity Root-Cause Fix + Sidebar Logo Restore

**Deploy:** `96d26baa-4042-4423-91e1-61ba425ff4f8`

**Root cause confirmed from DB induk schema (read-only inspection, no schema/data writes):**
- `mst_pegawai` has no `username` column. Relevant fields include `nama_pegawai`, `nip_baru`, `nip_lama`, `jabatan_id`, `golongan_id`, `status`, `is_active`.
- Username is in `akun_pengguna.username`; identity link is `akun_pengguna.pegawai_id` -> `mst_pegawai.nip_baru` (or `nip_lama`).
- Previous `mst_pegawai?username=eq...` REST lookup was structurally wrong, so most users fell back to username.
- Verified rows from DB induk without exposing secrets/passwords:
  - `ikhsanuddin` -> `La Ode Ikhsanuddin Hamid, SST., M.Si.`
  - `dhinda.berliana` -> `Putri Dhinda Berliana, S.Tr.Stat.`
  - actual username is `m.mahbubbillah` -> `M.Mahbubbillah, S.Tr.Stat.`

**Fixes:**
- `src/server/api/users.ts`: employee lookup now reads `akun_pengguna` first, then resolves `mst_pegawai` by NIP (`nip_baru`/`nip_lama`), returning official `nama_pegawai`.
- `src/server/api/auth.ts`: login/session user name now resolves through the same DB-induk relationship instead of saving username as name.
- `src/components/layout/sidebar.tsx`: restored sidebar PST logo using `/icon_pst.png`; removed replacement sparkle icon.
- Continued prior `staff-performance` hardening: waits for auth hydration before SUPERADMIN fetch and buttons/cards are mobile shrink-safe.

**Validation:**
- `bunx tsc --noEmit` passed.
- `bun run lint` passed.
- `bun run build` passed; known Vinxi `use server` sourcemap warnings remain non-blocking.
- Wrangler deploy succeeded.

**Safety:** no DB schema/data mutation performed; only read-only schema/row probes. Secrets/password hashes redacted/omitted from notes.

## 2026-05-26 — Analytics theme polish + Viewer role + Ubah Role menu

- Read `.ai`; confirmed exactly 10 files and no subfolders before changes.
- Analytics page card surfaces were too close to the app background, so stats/chart cards now use warm bordered gradient surfaces, ring, blur, and stronger shadows aligned with the existing PST warm UI.
- Chart colors were changed from generic blue/green/purple palette to the app warm orange/brown palette with rounded bars and softer borders.
- Added `VIEWER` role in app types/schema validators and default AppRole seed logic. Primary role resolution priority is now `SUPERADMIN > VIEWER > ADMIN`.
- Access model: `ADMIN` sees operational menus only; `VIEWER` sees operational + analytic menus; `SUPERADMIN` keeps full access.
- Added `Ubah Role` menu item without deleting existing `Admin` menu; new route `/dashboard/ubah-role` reuses the existing role management page.
- Added migration `migrations/2026-05-26-add-viewer-role.sql` to add enum value `VIEWER` and seed/update the `AppRole` row.
- Validation: `bunx tsc --noEmit` passed; production build/deploy passed; Cloudflare version `6b5f98d7-d134-41fa-9b9e-cf3e29976850`.
- Live route sanity returned HTTP 200 for `/dashboard/analisis`, `/dashboard/kinerja-petugas`, and `/dashboard/ubah-role`.
- Operational note: direct local psql migration attempt could not be completed because available `.env` database credentials/URI were not accepted for the current target DB; apply the SQL migration in Supabase before assigning `VIEWER` in production if the enum is not already present.
