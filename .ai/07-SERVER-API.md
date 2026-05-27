# SERVER API INVENTORY

**Last updated:** 2026-05-23 01:35 UTC

---

## Server API Modules

| File | Purpose | Status |
|------|---------|--------|
| `src/server/api/auth.ts` | Legacy auth bridge + session | ✅ Active |
| `src/server/api/queue.ts` | Queue CRUD, display, years | ✅ Active |
| `src/server/api/services.ts` | Service management | ✅ Active |
| `src/server/api/analytics.ts` | Dashboard analytics | ✅ Active |
| `src/server/api/users.ts` | User/role access bridge | ✅ Active |
| `src/server/api/notifications.ts` | Notification list/read status | ✅ Active |
| `src/server/api/display-videos.ts` | Display video playlist management | ✅ Active |
| `src/server/api/video-metadata.ts` | Video metadata extraction | ✅ Active |
| `src/server/api/service-ratings.ts` | Public service rating submissions | ✅ Active |
| `src/server/api/wa-bot-config.ts` | Encrypted external WA Bot config | ✅ Active |
| `src/server/api/role-access.ts` | Dashboard role gating | ✅ Active |
| `src/server/api/visitor.ts` | Visitor/tracking endpoints | ✅ Active |
| `src/server/api/staff-performance-export.ts` | Staff performance exports | ✅ Active |

## Recent API Changes

- `getQueueYears()` returns distinct queue years from actual `queues.queueDate` data.
- Dynamic year options are generated with `yearOptionsFromYears(years)`.
- Queue year filters no longer show hardcoded years with no queue data.

## Notes

- Server modules use TanStack Start server functions with Supabase REST/queries where appropriate.
- Build warnings about `use server` sourcemaps are known non-blocking Vinxi/Rollup warnings; production builds and deploys succeed.

## 2026-05-26 — Notification unread dropdown + history behavior

- User reported notifications still appeared after redirect/read actions and requested a notification history button containing all notifications that ever arrived.
- `.ai` governance checked via file listing: still exactly 10 markdown files and no folders.
- Patched `src/components/layout/topbar.tsx`:
  - Dropdown default list now shows only unread notifications (`unreadNotifications()`), so read items disappear immediately from the active notification list.
  - Clicking a notification now optimistically marks it read locally, awaits `markAsRead(id)`, then redirects to the mapped URL.
  - `Tandai semua sudah dibaca` now optimistically marks all loaded notifications as read, clears notification hash to force fresh reload, rolls back on server failure, and then reloads.
  - Added `Riwayat notifikasi` toggle in the notification menu; history view shows all loaded notifications (up to 50), including read items.
  - Empty unread state still exposes the history button, so users can open history even when no unread notifications remain.
- Patched `src/server/api/notifications.ts`:
  - `markAllAsRead(userId)` now includes global notifications (`userId is null`) plus user-specific notifications when the user ID is a UUID; legacy/non-UUID auth users still mark global notifications read.
- Validation: `bunx tsc --noEmit` passed, strict eslint passed, production build/deploy passed.
- Deployment version: `455b4bfb-60c4-4e20-8d4d-01c03ec2f14c`; live smoke `/login` and `/dashboard/notifikasi` returned HTTP 200.
- Authenticated visual/click QA for the actual notification dropdown still requires an active browser login session.

## 2026-05-26 — SKD config Invalid API key root-cause patch

- User clarified queue inserts to the new app DB work, while SKD config save fails with Supabase `Invalid API key` against the same new DB.
- Re-read `.ai` file inventory; `.ai` still contains exactly 10 files and no folders.
- Root cause found in code path difference:
  - Queue API (`src/server/api/queue.ts`) uses app DB REST config strictly from `NEW_SUPABASE_URL` and `NEW_SUPABASE_SERVICE_ROLE_KEY`, deriving URL from `NEW_DATABASE_URL` when needed.
  - SKD config API (`src/server/api/skd-config.ts`) still allowed fallback to legacy `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`.
  - If legacy URL/key or mixed new URL + old key is present in Worker runtime, SKD can hit the wrong Supabase project/key even though queue writes still work.
- Patched `src/server/api/skd-config.ts` to match the queue API's app-DB-only behavior:
  - `getSupabaseUrl()` now uses `NEW_SUPABASE_URL` or derives the project URL from `NEW_DATABASE_URL`.
  - `restHeaders()` now requires `NEW_SUPABASE_SERVICE_ROLE_KEY` and no longer falls back to legacy auth DB keys.
- Validation passed: `bunx tsc --noEmit`, strict eslint, production build, Cloudflare deploy.
- Deployment version: `e4811062-d14e-4355-a66b-60a5375ab5dc`; live route smoke `/dashboard/pengaturan-skd` returned HTTP 200.
- No raw secrets were written to `.ai`.

## 2026-05-26 — Kelola Akses route rename and guaranteed VIEWER role option

- User clarified that the VIEWER option was still missing in the role picker under the access management page, and requested renaming `Kelola Admin` to `Kelola Akses` with a matching URI.
- Patched `src/server/api/role-access.ts` so `getAvailableRoles()` always returns the canonical role list (`SUPERADMIN`, `ADMIN`, `VIEWER`) even when the `AppRole` table is missing/stale or the VIEWER insert has not materialized yet. DB rows still override names/descriptions when available.
- Renamed route file from `src/routes/dashboard/admin.tsx` to `src/routes/dashboard/kelola-akses.tsx`.
- Removed old `src/routes/dashboard/ubah-role.tsx` alias route.
- Patched navigation and dashboard quick link to use `/dashboard/kelola-akses` and label `Kelola Akses`.
- Patched topbar breadcrumb label for `kelola-akses`.
- Updated page title/header/copy from `Kelola Admin` to `Kelola Akses` / access-user wording.
- Validation passed: `bunx tsc --noEmit`, strict eslint, production build, Cloudflare deploy.
- Deployment version: `689419bd-ad8d-4edd-ad16-1bbec7d1b8f2`; live smoke `/dashboard/kelola-akses` returned HTTP 200.
- `.ai` remains exactly 10 files and 0 folders.

## 2026-05-26 — Live login hotfix after Cloudflare log QA

- User requested live browser QA and Cloudflare Worker log inspection after login still failed.
- Live Playwright/browser QA reproduced the failure: submitting `m.mahbubbillah` / provided password stayed on `/login` with `Auth service error` before the final patch.
- `wrangler tail antrean-pst --format=json` confirmed the server action request hit `src_server_api_auth_ts--loginAction` and returned HTTP 200 with no Worker exception, meaning the app-level login action returned the error.
- Direct local Supabase REST verification showed the important difference:
  - Legacy/auth `SUPABASE_ANON_KEY` successfully calls `rpc/verify_user_password` and returns the user payload.
  - Legacy/auth `SUPABASE_SERVICE_ROLE_KEY` returns 401 `Invalid API key`.
- The interim Postgres-direct auth patch worked locally against `DATABASE_URL` but failed in deployed Worker runtime, so it was reverted.
- Final fix in `src/server/api/auth.ts` restores Supabase REST RPC login, but uses `SUPABASE_ANON_KEY` first and only falls back to `SUPABASE_SERVICE_ROLE_KEY` if anon is absent.
- Production deploy version: `c13aa7d7-7be8-48dc-ab6f-823c7c7c6f63`.
- Post-deploy live Playwright QA using the provided account succeeded and landed on `/dashboard`; dashboard body showed logged-in user `m.mahbubbillah` with `SUPERADMIN`.
- Follow-up: the legacy/auth service role key in `.env` / Worker remains invalid for REST and should be rotated/replaced later, but login is restored because the RPC works with anon key.

## 2026-05-26 — SKD config save recovery and live UI update to 2026

- User reported SKD config save failed with PostgREST `PGRST205` because `public.skd_configs` was missing from the new app Supabase schema.
- Confirmed via REST that `skd_configs` and `SkdConfig` were absent; PostgREST only suggested existing `public.WaBotConfig`.
- Created the missing DB table structure only, without setting SKD year directly:
  - `public.skd_configs(id uuid primary key default gen_random_uuid(), year integer not null, url text not null, narrative text, updated_at timestamptz not null default now(), updated_by text)`.
  - `skd_configs_updated_at_idx` on `updated_at desc`.
  - Sent `notify pgrst, 'reload schema'` so PostgREST could see the table.
- Verified REST `GET /rest/v1/skd_configs?select=*&limit=1` returns HTTP 200 instead of PGRST205.
- Per user instruction, changed SKD year to `2026` only through live browser UI:
  - Logged in live as provided account.
  - Opened `/dashboard/pengaturan-skd`.
  - Filled `Tahun SKD` with `2026`.
  - Clicked `Simpan Konfigurasi`.
- Post-save live browser QA confirmed the field persisted as `2026` and the page preview shows SKD 2026.
- No hardcoded source change and no direct API write was used to change the year.

## 2026-05-26 — SKD config PATCH hotfix with WHERE clause

- User reported live save still failed with PostgREST code `21000`: `UPDATE requires a WHERE clause`.
- Root cause: `updateSkdConfigAction` used `PATCH /rest/v1/skd_configs?limit=1`; PostgREST requires an actual filter such as `id=eq...`, and `limit=1` is not a WHERE clause.
- Patched `src/server/api/skd-config.ts`:
  - Existing row lookup now requests `select=id&order=updated_at.desc&limit=1`.
  - PATCH endpoint now uses `id=eq.${existing[0].id}`.
  - Added a short code comment explaining why the WHERE filter is required.
- Validation:
  - `bunx tsc --noEmit` passed.
  - `bunx eslint src/ --max-warnings=0` passed.
  - Production deploy version: `b3f35cb1-daaf-488f-a63f-6cc5be73c54d`.
- Live browser QA was performed through the UI only:
  - Logged into `https://antrean.buseldata.com` as the provided account.
  - Opened `/dashboard/pengaturan-skd`.
  - Filled `Tahun SKD` with `2026`.
  - Clicked `Simpan Konfigurasi`.
  - Observed `_server` responses HTTP 200.
  - Confirmed no `Gagal menyimpan`, no `UPDATE requires`, and no `PGRST205` appeared.
  - Confirmed the input value remained `2026` and previews showed SKD 2026.

## 2026-05-26 — Tracking page SKD config and desktop spacing fix

- User reported the public tracking page still displayed hardcoded SKD 2025 text/buttons after Kelola SKD was set to 2026.
- Root cause: `src/routes/form-pengunjung/lacak.tsx` used hardcoded copy `SKD 2025` and `getSkdUrl()` from the browser/local static config instead of reading the persisted server config.
- Patched tracking page:
  - Import and call `getSkdConfigAction()` on mount.
  - Store `skdYear` and `skdUrl` signals with safe fallback to `SKD_CONFIG`.
  - Render SKD narrative/button dynamically with `skdYear()`.
  - Use `skdUrl()` for the survey link.
- Spacing fix:
  - Increased desktop padding/vertical rhythm in the tracking result card (`space-y-5 p-6 md:p-8`).
  - Increased SKD panel desktop padding (`md:p-6`).
  - Increased success queue-number panel padding in `src/routes/form-pengunjung/[uuid].tsx` (`mt-5 ... md:p-6`) to keep “Nomor Antrean Anda” away from borders on desktop.
- Validation:
  - `bunx tsc --noEmit` passed.
  - `bunx eslint src/ --max-warnings=0` passed.
  - Production deploy version: `13a84e0b-58a5-4b39-be55-c0e84e8097c5`.
  - Live browser QA opened `/form-pengunjung/lacak?id=HDys5BuUG-TegKkN` and confirmed SKD text/button show 2026 and no 2025 text remains.
  - Desktop screenshot/vision QA confirmed the “Nomor Antrean Anda” card has comfortable spacing and SKD section shows 2026.

## 2026-05-26 — Kelola Akses single-role enforcement

- User requested Kelola Akses no longer use checkboxes because one user can only have one role.
- Patched UI `src/routes/dashboard/kelola-akses.tsx`:
  - Replaced checkbox role pickers with radio inputs for both add and edit flows.
  - Copy now states every user may only have one active role.
  - Add form title changed to `Tambah Akses Pengguna` so edits happen from table action `Ubah Role`.
- Patched API `src/server/api/role-access.ts`:
  - `updateRoleAccess(username, roles, allowExisting = true)` now only accepts first selected role.
  - Add flow passes `allowExisting=false`, checks existing `UserRoleAccess` row by username, and rejects duplicates with `Username sudah memiliki akses. Gunakan tombol Ubah Role pada tabel.`
  - Edit flow still replaces all previous mappings with a single new role row.
  - Existing-row lookup uses `select=username` because `UserRoleAccess` has no `id` column.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `3e369440-203d-45b3-a438-e895702551bd`.
  - Live browser QA logged in as `m.mahbubbillah`, opened `/dashboard/kelola-akses`, confirmed 3 radio inputs and 0 checkbox inputs, and duplicate add of existing username was rejected with the expected message.

## 2026-05-26 — Kelola Akses employee info restored from legacy user DB

- User reported employee names reverted to username/fallback and Info Pegawai fields were mostly unavailable.
- Root cause: `src/server/api/users.ts` queried the legacy/auth user DB with `SUPABASE_SERVICE_ROLE_KEY`, which is invalid/401 in the current environment. Login already uses the same legacy DB successfully through `SUPABASE_ANON_KEY`.
- Patched both single lookup and batch Kelola Akses lookup to use `SUPABASE_ANON_KEY ?? SUPABASE_SERVICE_ROLE_KEY` for legacy DB reads.
- Validation:
  - Direct legacy REST check confirmed `SUPABASE_SERVICE_ROLE_KEY` returns 401 for `akun_pengguna`/`mst_pegawai`, while `SUPABASE_ANON_KEY` returns 200.
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `1d718d77-c304-4cf7-a442-4c797dc68c0b`.
  - Live browser QA logged in as `m.mahbubbillah`, opened `/dashboard/kelola-akses`, and confirmed real employee names appear in the table with fallback count 0 on first page.
  - Live browser QA opened Info Pegawai for `ade.abu`; modal showed name, NIP, jabatan, pangkat/golongan, status pegawai, jenis kelamin, pendidikan, and role.
