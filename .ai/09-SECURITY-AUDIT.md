# SECURITY / SEO / PWA AUDIT

**Last updated:** 2026-05-23 01:35 UTC

---

## Security Headers

`public/_headers` exists and contains:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self)`
- `X-Permitted-Cross-Domain-Policies: none`
- `X-DNS-Prefetch-Control: off`
- `Cross-Origin-Opener-Policy: same-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`

## SEO / PWA Assets

| Asset | Status |
|-------|--------|
| `public/robots.txt` | ✅ Present |
| `public/sitemap.xml` | ✅ Present |
| `public/manifest.webmanifest` | ✅ Present |
| `public/favicon.ico` | ✅ Present |
| `public/icon_pst.png` | ✅ Present |
| `apple-touch-icon` link | ✅ Present in `entry-server.tsx` |
| `theme-color` meta | ✅ Present in `entry-server.tsx` |

## Public SEO Meta

- `/`, `/login`, `/queue-display`, `/service-rating` have titles/descriptions.
- `/`, `/queue-display`, `/service-rating` include Open Graph/Twitter metadata.

## Source Security/WCAG Scan

- 0 `console.log/warn/error/debug` calls found in `src`.
- 0 obvious text-size violations (`text-[10px]`, `text-[11px]`).
- 0 obvious low-contrast gray token violations (`text-gray-400`, `text-gray-500`).
- 0 obvious buttons without `type=`.
- 0 empty `aria-label`.

## Known Follow-ups

- `/track/:code` could receive route-specific SEO meta if public sharing becomes important.
- Automated contrast measurement can be added later; current verification is source + visual QA based.

## Dependency Audit (2026-05-23)

**7 vulnerabilities found (3 high, 4 moderate):**

| Package | Severity | Advisory | Path |
|---------|----------|----------|------|
| h3 <1.15.6 | 2 high, 3 moderate | Path traversal, SSE injection, request smuggling | vinxi → unstorage → h3 |
| drizzle-orm <0.45.2 | high | SQL injection via escaped identifiers | direct + vinxi → unstorage → db0 → drizzle-orm |
| esbuild <=0.24.2 | moderate | Dev server request bypass | drizzle-kit, vinxi, vite, wrangler |

**Status:** Transitive dependencies (h3, esbuild) require upstream package updates. drizzle-orm is a direct dependency but upgrading from 0.39 → 0.45 may require schema/API changes. Documented for future maintenance window.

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

## 2026-05-26 — Role/menu policy update: viewer analytics and admin role editor

- User requested removal of the standalone `Ubah Role` sidebar menu, replacement of the `Hapus Akses` button on `Kelola Admin` with `Ubah Role`, improved dark-mode modal colors, and role policy where VIEWER can access operational + analytics menus while ADMIN cannot access analytics.
- `.ai` inventory checked first: still exactly 10 files and no folders.
- Existing role model already included `VIEWER` in `src/lib/auth.ts`, validators, DB enum, and role-access fallback list.
- Existing analytics route guards already allowed `SUPERADMIN` + `VIEWER` and blocked `ADMIN` for `/dashboard/analisis`, `/dashboard/kinerja-petugas`, and staff performance export.
- Patched `src/components/layout/sidebar.tsx`:
  - Removed standalone `/dashboard/ubah-role` navigation item.
  - Preserved analytics menu filter: analytics visible only for `SUPERADMIN` and `VIEWER`, not `ADMIN`.
- Patched `src/routes/dashboard/admin.tsx`:
  - Removed `deleteUserAccess` usage and removed the `Hapus Akses` action from the admin list.
  - Replaced row action with `Ubah Role` button.
  - Added in-place role edit modal that reuses available role options and `updateRoleAccessProxy`.
  - Modal colors were made explicit for light/dark mode using the app's brown/orange palette to avoid odd dark-mode contrast.
  - Save handler now returns a boolean so the edit modal only closes after a successful role update.
- Validation passed: `bunx tsc --noEmit`, strict eslint, production build, Cloudflare deploy.
- Deployment version: `511fa779-4a7c-4801-9d6b-75fdfacdcda8`.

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

## 2026-05-26 — Emergency login recovery: restore split Supabase secrets

- User reported login failure immediately after access-role changes.
- Root cause identified as Cloudflare Worker secrets being overwritten with the app/new Supabase credentials for both `SUPABASE_*` and `NEW_SUPABASE_*` names.
- Login/auth RPC uses legacy/auth DB secrets: `SUPABASE_URL`, `DATABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- App data uses new DB secrets: `NEW_SUPABASE_URL`, `NEW_DATABASE_URL`, `NEW_SUPABASE_ANON_KEY`, and `NEW_SUPABASE_SERVICE_ROLE_KEY`.
- Restored Cloudflare Worker secrets from local `.env` without printing raw secret values:
  - `SUPABASE_*` and `DATABASE_URL` back to legacy/auth DB.
  - `NEW_SUPABASE_*` and `NEW_DATABASE_URL` to new app DB.
- No source-code changes were required for this recovery step.
- Live `/login` smoke returned HTTP 200 after secret restore.
- Important: future Supabase secret work must never overwrite `SUPABASE_*` with `NEW_SUPABASE_*`; keep auth DB and app DB separated.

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
