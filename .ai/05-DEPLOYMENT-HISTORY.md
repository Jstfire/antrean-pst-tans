# DEPLOYMENT HISTORY

**Last updated:** 2026-05-23 01:35 UTC

---

## Recent Deployments

| Version | Date | Description |
|---------|------|-------------|
| `020821fe` | 2026-05-23 12:03 | Login: redeploy after stale proc_505ac9b124ff overwrote — single logo confirmed |
| `3fac6e23` | 2026-05-23 11:55 | Login: remove duplicate logo from form card (CardHeader) |
| `e03adf28` | 2026-05-23 11:43 | Login: bg solid fallback full-height, headline text-5xl/600, footer text explicit dark contrast #C4A08A |
| `70add66b` | 2026-05-23 17:45 | Queue display titles verified at 36px/text-4xl via plain h3; login grid proportional two-column + WCAG aria label/text bump |
| `82a978e7` | 2026-05-23 15:55 | Branding correction: single sidebar logo, smaller login/sidebar logos, login system info/benefits |
| `4818b315` | 2026-05-23 15:25 | Topbar employee-name source cleanup; removed final frontend hardcoded name mapping |
| `c7b6d5e9` | 2026-05-23 15:05 | Shared DataTable mobile toolbar/pagination hardening |
| `67dc3de3` | 2026-05-23 14:45 | Kelola Admin DataTable official-name/source fallback hardening |
| `207e56d8` | 2026-05-23 14:25 | Analytics chart mobile guards + staff-performance row wrapping/labels |
| `6195ba07` | 2026-05-23 14:05 | Official login/sidebar logo assets with light/dark variants |
| `b3f02541` | 2026-05-23 13:10 | Client logout cookie cleanup + Jakarta period bounds + analytics period dropdown consolidation |
| `96d26baa` | 2026-05-23 06:35 | DB-induk employee-name root-cause fix + sidebar PST logo restore + staff-performance auth/mobile hardening |
| `2f00963` | 2026-05-23 03:35 | UI Showcase checkbox PST theme polish (commit only) |
| `65b20f08` | 2026-05-23 06:05 | UI/auth canonical name hardening for `ikhsanuddin` |
| `b2f153ea` | 2026-05-23 05:55 | Canonical employee display name fix for `ikhsanuddin` |
| `71f5f9a3` | 2026-05-23 05:25 | Analytics header responsive Select/action control polish |
| `5d04fddf` | 2026-05-23 05:10 | Dashboard route auth guard / post-logout protected-route redirect fix |
| `1a5e4b00` | 2026-05-23 04:45 | Queue display responsive header hardening |
| `08134fdd` | 2026-05-23 04:20 | WA Bot client-side SUPERADMIN role UX guard |
| `89576f29` | 2026-05-23 03:35 | UI Showcase checkbox PST theme polish (deploy) |
| `7faf03ae` | 2026-05-23 03:20 | Shared disabled button visual state polish after visitor tracking QA |
| `0b71b442` | 2026-05-23 03:00 | Kelola Video badge normalization + source QA sweep |
| `49a9964f` | 2026-05-23 02:45 | Notifications badge localization: Pusat Notifikasi |
| `e3010610` | 2026-05-23 02:05 | Sidebar active dark fix, employee fallback, admin skeleton fix, DataTable polish, login system info |
| `c277578a` | 2026-05-23 01:35 | WA Bot title casing fix + breadcrumb localization |
| `1a7ffcf1` | 2026-05-23 01:27 | Breadcrumb labels localized |
| `8bc7c056` | 2026-05-23 01:27 | Year filter aria labels |
| `39ee7b05` | 2026-05-23 01:22 | Wrangler v4 upgrade + deploy fix |
| `1cd06ec7` | 2026-05-23 01:12 | Dynamic year dropdown + page-size dropdown |
| `16697b9` | 2026-05-22 | Dashboard controls + full datatable features |
| `e2280f4` | 2026-05-22 | Dynamic year filters + WCAG improvements |

## Deploy Blockers Resolved

    29|- **Wrangler v3 → v4**: Fixed `entitlements.not_available [code: 10007]` error

## Deployment Checklist (from 06-DEPLOYMENT.md)

1. `bun run build` — verify exit 0
2. `bunx wrangler deploy .output/server/index.mjs --assets .output/public`
3. Verify Current Version ID in output
4. `curl -s -o /dev/null -w "%{http_code}" <URL>` — confirm 200
5. QA live with cache-bust `?v=<version>`
6. `git add -A && git commit` locally

- **CF API error**: Account-level entitlement issue resolved by Wrangler upgrade

| `ff911600` | 2026-05-23 16:35 | Kelola Admin skeleton guard + centered sidebar branding |

| `b1b87957` | 2026-05-23 16:50 | Login info/chips dipindah ke bar horizontal terpisah di atas form card |
| `29d61d50` | 2026-05-23 | Queue display: Sedang Dilayani inner card disederhanakan, title font-size naik/weight turun |
| `b3231c41` | 2026-05-23 | Root `/` (index.tsx) diganti jadi layout dua kolom: kiri logo+info+keunggulan, kanan form login |
| `8e7d6ce7` | 2026-05-23 | Queue display: Sedang Dilayani card disamakan visual dengan Antrean Berikutnya; title keduanya text-2xl font-bold; badge Live disamakan; "Dilayani oleh" row pakai border-t separator |
| `abb3c466` | 2026-05-23 | Queue display: title text-3xl font-extrabold; "Dilayani oleh" dipindah ke kolom kanan menyatu dengan "Layanan" |

| `18a8ebea` | 2026-05-25 | Kelola Admin: remove table filter, table only full employee name, modal complete employee details, topbar no unit, sidebar logo border softened |

| `ce1f8ce4` | 2026-05-25 | Kelola Admin final cleanup: modal without Unit Kerja and explicit `enableFilters={false}` for no row filter inputs |

| `ad40b651` | 2026-05-25 | DataTable filters are opt-in only; Kelola Admin row filter inputs removed live |

| `b949b867` | 2026-05-25 | Kelola Admin Role Akses checkboxes themed/custom, not plain browser checkboxes |

| `bf8e6ead` | 2026-05-25 | Topbar notification dropdown added with empty state `Tidak ada notifikasi saat ini` |

| `2e3ec2e1` | 2026-05-25 | Real notification dropdown + system event notifications for queue/status/rating/SKD events |

| `81cd1d9e` | 2026-05-25 | Notification topbar `onCleanup` import fix after dashboard error-boundary QA |
| `b4741b78` | 2026-05-25 | Notification global fallback fix for legacy/non-UUID auth IDs; live E2E queue-created notification verified |

| `5d50141d` | 2026-05-25 | Indonesian route aliases, `akses-publik` visitor URL, and clickable notification dropdown routing |

| `73066f04` | 2026-05-25 | Removed legacy English route files; added `/dashboard/notifikasi`; sitemap/robots updated for Indonesian URIs |

| `49de7448` | 2026-05-25 | `/tampilan-antrean` YouTube playlist advances on video ended event; responsive layout QA for 4 viewports |

| `03d8b5ae` | 2026-05-25 | Hardened `/tampilan-antrean` YouTube ended-event listener; 4 viewport live QA passes with no horizontal overflow or small tap targets |

| `9fe4b8a7` | 2026-05-25 | Aligned `/tampilan-antrean` video info panel with light-mode warm card palette; video iframe remains black |

| `d61e5c20` | 2026-05-26 | Reduced visual playlist circles on `/tampilan-antrean` while keeping 40x40 mobile tap target |

| `4e18dddc` | 2026-05-26 | Enlarged service/admin typography on `/tampilan-antrean` queue detail panels |

| `610e5ad2` | 2026-05-26 | Fixed login/index logo asset switching for light/dark mode |

| `1ccfd852` | 2026-05-26 | Made login dark/light toggle explicit with visible text label |

| `6b5f98d7` | 2026-05-26 | Analytics UI polish, VIEWER role code support, and `/dashboard/ubah-role` menu/route |

## 2026-05-26 — Autonomous lint hygiene pass

- Continued autonomous maintenance after user requested continuous work.
- Re-read all `.ai` files; `.ai` still contains exactly 10 files and no folders.
- Ran `bunx tsc --noEmit` and `bunx eslint src/ --max-warnings=0`; initial eslint surfaced 8 pre-existing unused warnings.
- Removed unused `Zap` imports from login/index pages while preserving visible theme toggle and login layout.
- Removed unused SKD loading signal/empty finally block and unused catch binding in `pengaturan-skd`.
- Removed unused SKD constants/imports in visitor tracking page.
- Removed unused role/employee helper imports/function in `server/api/users.ts`.
- Re-ran `bunx tsc --noEmit` and strict eslint successfully with zero warnings.
- Production build/deploy completed; Cloudflare version `df960835-1514-41a6-86f5-93fe065f51a2`.

## 2026-05-26 — QR Code target corrected to preload public flow

- User reported QR code was still not updated and then clarified the QR target URL was still wrong.
- Re-read `.ai`; `.ai` remained exactly 10 files and no folders.
- Confirmed visitor backend uses default public UUID `akses-publik` with form route `/form-pengunjung/akses-publik`, and the preload flow exists at `/form-pengunjung/preload/akses-publik` -> `/form-pengunjung/akses-publik?directToForm=true`.
- Re-generated QR image `public/qrcodes/pst-qrcode-public.png` with target `https://antrean.buseldata.com/form-pengunjung/preload/akses-publik`.
- Updated dashboard QR page to display the same preload URL and use cache-busted image version `20260526-preload-akses-publik`.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; live preload target returned HTTP 200 before deploy.
- Production build/deploy passed; Cloudflare version `253fbeba-cf41-4223-b5e7-7d868ce7c25f`.
- Live asset check returned HTTP 200 and 12075 bytes for `/qrcodes/pst-qrcode-public.png?v=20260526-preload-akses-publik`.

## 2026-05-26 — QR direct URL + visitor form layout correction

- User corrected the QR target: must be direct `https://antrean.buseldata.com/form-pengunjung/akses-publik`, not preload.
- Regenerated `public/qrcodes/pst-qrcode-public.png` with direct target `https://antrean.buseldata.com/form-pengunjung/akses-publik`.
- Updated dashboard QR page to display the direct URL and cache-bust with `20260526-direct-akses-publik`.
- Updated visitor form `/form-pengunjung/[uuid]`: service input changed from stacked option cards to dropdown with placeholder `Pilih Layanan`.
- Restyled queue type input from default blue radio controls to warm themed two-card selector matching the current UI.
- Reworked visitor form shell for cleaner responsive layout: wider `max-w-xl`, warm page gradient, stronger card surface, tuned padding and typography.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; production build/deploy passed; Cloudflare version `6cb6bac8-e179-43e0-b8a5-1f71a195b545`.
- Live QA 4 viewports for `/form-pengunjung/akses-publik`: 360x800, 390x844, 768x1024, 1366x768 all had `overflowX=0`, showed `Pilih Layanan`, and showed themed `Offline`/`Online` selectors.
- Live QR asset check returned HTTP 200 and 10886 bytes for `/qrcodes/pst-qrcode-public.png?v=20260526-direct-akses-publik`.

## 2026-05-26 — Login mobile layout cleaned up

- User reported mobile login remained messy and requested the mobile PST queue logo not use a div background.
- Re-read `.ai`; `.ai` remained exactly 10 files and no folders.
- Updated login layout in `src/routes/index.tsx` and synced `src/routes/login.tsx`.
- Mobile login now uses tighter page padding, reduced card padding on small screens, safer theme-toggle positioning, and responsive CTA layout.
- Removed the logo icon wrapper/background box on mobile; mobile logo is now a plain image (`antrean_light.png`/`antrean_dark.png`) beside app text.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; production build/deploy passed; Cloudflare version `4e54e724-0e65-46f6-b20c-9b113dc6d4f5`.
- Live QA for `/login`: 360x800, 390x844, 768x1024, and 1366x768 all had `overflowX=0`; mobile logo visible as plain image; card/CTA widths fit viewport.

## 2026-05-26 — Login mobile public display CTA alignment

- User reported the `Ingin melihat tampilan antrean publik?` text and SVG were still not aligned on mobile.
- Reworked the login CTA layout: icon and text now live inside a dedicated inline flex row, while the action button remains full-width underneath on mobile and inline on larger screens.
- Synced the same change from `src/routes/index.tsx` to `src/routes/login.tsx`.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; production build/deploy passed; Cloudflare version `aabcdeb6-ccf9-435b-b76d-8fe56985c0dd`.
- Live mobile QA for `/login`: 360x800 and 390x844 both had `overflowX=0`; icon/text top delta was 3px, indicating aligned mobile CTA row.

## 2026-05-26 — Mobile notification click redirect hardening

- User reported notification items on phone could not be clicked and did not redirect to the intended URL.
- Re-read `.ai`; `.ai` remained exactly 10 files and no folders.
- Audited `src/components/layout/topbar.tsx`: notification items were `<button>` elements using Solid router `navigate(...)` only.
- Changed notification items to real anchors with `href={notificationHref(item.type)}` so mobile/touch browsers have a native navigation target.
- Kept the click handler to close the menu, but switched redirect to `window.location.href = notificationHref(item.type)` for a full reliable redirect on mobile.
- Removed now-unused `useNavigate` import/variable.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; production build/deploy passed; Cloudflare version `13d1912f-f8f0-4820-af76-7ce71b6a0ab6`.
- Note: live authenticated touch QA could not be performed from the automation context without a real session, but the deployed markup now has native anchor href fallback plus explicit window redirect.

## 2026-05-26 — Full mobile layout QA pass and global shell hardening

- User requested full mobile QA across the app because layouts were still messy.
- Re-read `.ai`; `.ai` stayed exactly 10 files and no folders.
- Ran Playwright mobile QA at 360x800/touch for public routes: `/`, `/login`, `/tampilan-antrean`, `/penilaian-layanan`, `/form-pengunjung/akses-publik`, `/form-pengunjung/lacak`.
- Public route QA found no actual horizontal document overflow, but detected an offscreen decorative blob on `/tampilan-antrean`; the blob was resized/repositioned for mobile.
- Hardened shared dashboard mobile shell for authenticated pages that could not be visually accessed without a fresh login session:
  - `DashboardLayout` mobile content padding reduced from 16px to 12px.
  - `Topbar` mobile margin/height/gaps/padding reduced for small screens.
  - Notification and user dropdowns now use `w-[calc(100vw-1.5rem)]` with max widths so they cannot exceed phone viewport.
  - Notification items use larger touch padding and `touch-manipulation`.
  - Sidebar mobile width now caps at `min(18rem, calc(100vw - 2rem))`.
  - Shared dialogs now use viewport-safe width/height, vertical scroll, smaller mobile padding, and stacked mobile footers.
- Validation: `bunx tsc --noEmit` passed; strict eslint passed; production build/deploy passed; Cloudflare version `59aeb044-0f57-4bfc-81b5-1eab237875a9`.
- Post-deploy public mobile QA at 360x800 returned `overflowX=0` for all six public routes above.
- Protected dashboard visual QA remains limited by lack of authenticated session, so changes focused on shared shell/components used by all dashboard pages.

## 2026-05-26 — Autonomous mobile QA continuation: tables, filters, cards

- User asked to continue autonomously/continuously and reminded `.ai` governance.
- Re-read all `.ai` files; confirmed `.ai` has exactly 10 files and 0 folders.
- Source-level mobile audit continued for protected dashboard routes/components because fresh authenticated browser session is still unavailable.
- Patched shared components used across dashboard pages:
  - `src/components/ui/card.tsx`: `CardContent`/`CardFooter` now use smaller mobile padding (`p-4`) while keeping `sm:p-6` desktop spacing.
  - `src/components/ui/data-table.tsx`: toolbar/search stacks cleanly on phones, column dropdown no longer has mobile min-width, table cell padding is reduced on phones, and pagination becomes a two-column mobile grid with page-size select full width.
  - `src/components/queue/queue-filters.tsx`: filters changed from min-width flex wrapping to a mobile-first grid; date inputs become full width.
  - `src/routes/dashboard/admin.tsx`: employee detail modal label/value rows stack on mobile instead of fixed `9rem + 1fr` grid.
- Validation passed: `bunx tsc --noEmit`, strict eslint, production build, and Cloudflare deploy.
- Deployment version: `2aca9c42-a6df-4388-ae9c-bd61941b4901`.
- Post-deploy mobile QA at 360x800/touch for public routes (`/`, `/login`, `/tampilan-antrean`, `/penilaian-layanan`, `/form-pengunjung/akses-publik`, `/form-pengunjung/lacak`) returned `overflowX=0` for all routes.

## 2026-05-26 — Autonomous mobile QA continuation: semua-antrean page

- User again requested continuous autonomous QA and `.ai` governance.
- Re-read all `.ai` files; confirmed exactly 10 files and 0 folders.
- Continued source-level mobile audit on `/dashboard/semua-antrean` because it has dense filters, a wide archive table, pagination, and a custom detail modal.
- Patched `src/routes/dashboard/semua-antrean.tsx`:
  - Removed duplicate inner page padding so it relies on shared `DashboardLayout` mobile padding.
  - Refresh button is full-width on mobile, auto-width from `sm` up.
  - Status filter chips now live in a horizontal scroll container on phones instead of wrapping into messy multi-row blocks.
  - Pagination summary can wrap naturally instead of forcing `whitespace-nowrap`.
  - Detail modal now uses `max-h`/internal scroll, smaller mobile padding, stacked label/value rows, break-word values, and full-width close button on mobile.
- Validation passed: `bunx tsc --noEmit`, strict eslint, production build, Cloudflare deploy.
- Deployment version: `cdd777a8-70fe-49f9-a13c-4bf409eaa534`.
- Public mobile QA at 360x800/touch still returned `overflowX=0` for `/`, `/login`, `/tampilan-antrean`, `/penilaian-layanan`, `/form-pengunjung/akses-publik`, and `/form-pengunjung/lacak`.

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

## 2026-05-26 — Tracking mobile QA and SKD CTA theme polish

- User reported `Isi SKD` button on public tracking page was not visually aligned with the warm orange/cream application theme and mobile UI looked messy.
- Live mobile audit before patch used Playwright viewport 390x844 and screenshot `/tmp/tracking-mobile-before.png`.
- Vision QA identified:
  - SKD primary button still used blue/default styling.
  - Detail rows were cramped on mobile because two-column flex layout forced long labels/values to wrap awkwardly.
  - Nested padding made the SKD section feel tight on small screens.
- Patched `src/routes/form-pengunjung/lacak.tsx`:
  - Re-themed `Isi SKD` link to orange/brown gradient consistent with the rest of the page.
  - Changed SKD panel to warm gradient card treatment with orange text and softer shadow.
  - Shortened secondary action label from `Tandai Sudah Mengisi SKD` to `Sudah Mengisi SKD` for mobile fit.
  - Reduced mobile outer/card padding and added desktop-only larger padding.
  - Moved tracking content below the top-right theme toggle on mobile (`pt-10`).
  - Converted detail rows to single-column on mobile and flex two-column on `sm+`.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `c2ffaf17-3619-4887-95e1-2f08085c3a27`.
  - Full live browser mobile QA covered viewports 360x740, 375x667, 390x844, and 393x851.
  - All mobile QA results had `bodyWidth == htmlWidth == viewport width`, zero horizontal overflow offenders, SKD CTA no longer blue, and detail rows stacked as intended.
  - Final vision QA on `/tmp/tracking-mobile-iphone-12.png` confirmed cohesive warm theme, clear button hierarchy, and polished mobile spacing/layout.

## 2026-05-26 — Kelola Akses radio visual fix

- User clarified the role picker still looked like checkbox controls because the hidden input was radio but the custom visual indicator remained square with a checkmark icon.
- Patched `src/routes/dashboard/kelola-akses.tsx`:
  - Removed `Check` icon import/usage.
  - Replaced square custom indicators (`rounded-[0.45rem]` + checkmark) with circular radio indicators (`rounded-full`) and an inner dot on checked state.
  - Applied to both add-role and edit-role dialogs.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Grep confirmed no `Check`, `type="checkbox"`, or old `rounded-[0.45rem]` indicator remains in `kelola-akses.tsx`.
  - Production deploy version: `506c059b-7e2e-4007-a42c-8ac56c1c2356`.
  - Live browser QA on `/dashboard/kelola-akses` confirmed 3 radio inputs, 0 checkbox inputs, and round visual indicators.
  - Vision QA on `/tmp/access-radio-visual.png` confirmed Role Akses picker visually uses radio circle/dot controls instead of checkbox squares/checkmarks.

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

## 2026-05-26 — Mobile dashboard controls and warm/glass card unification

- User reported mobile dashboard UI was still messy: dropdowns and `Perbarui Data` buttons did not fill their container, and the initial dashboard cards/divs did not match the warm/glass theme used elsewhere.
- Patched shared components:
  - `src/components/ui/select.tsx`: select wrapper now uses `w-full min-w-0`; trigger uses `w-full min-w-0`; dropdown content uses trigger-width min width and warm orange focus ring.
  - `src/components/ui/data-table.tsx`: pagination page-size select now sits in a full-width wrapper on mobile, fixing the previous non-full-width dropdown behavior.
- Patched dashboard pages:
  - `src/routes/dashboard/index.tsx`: hero controls changed to a responsive grid so period dropdown, year dropdown, and `Perbarui Data` are full-width on mobile; dashboard metric/secondary cards now share a warm glass class; quick action buttons are full-width on mobile.
  - `src/routes/dashboard/antrean.tsx`: hero period/year dropdowns and refresh button use the same responsive full-width mobile grid.
  - `src/routes/dashboard/kelola-akses.tsx`: `Simpan Akses` button is full-width on mobile.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `c037be13-99b5-4676-a4e8-ff2c5ad0ff50`.
  - Live mobile browser QA at 390x844 covered `/dashboard`, `/dashboard/antrean`, `/dashboard/semua-antrean`, `/dashboard/kelola-akses`, and `/dashboard/analisis`.
  - QA confirmed `bodyWidth == htmlWidth == 390` on all checked pages; dashboard/antrean hero controls now render at 300px wide inside their 300px content column, and semua-antrean/data-table controls render at 332px inside their card.
  - Vision QA on `/tmp/mobile-final2-_dashboard.png` confirmed dropdowns and `Perbarui Data` are full-width within the hero and cards now share cohesive warm/glass styling.

## 2026-05-26 — Kelola Akses role picker dropdown

- User requested the Kelola Akses role picker use a dropdown instead of radio buttons/cards, while preserving the warm/glass UI theme.
- Patched `src/routes/dashboard/kelola-akses.tsx`:
  - Add form `Role Akses` now uses shared `Select` component.
  - Edit-role dialog `Role Akses` now uses shared `Select` component.
  - Role labels include the role name and description, e.g. `Admin — Akses operasional aplikasi tanpa kelola akses global`.
  - Removed the visible radio-card role picker UI from both add and edit flows.
- The shared `Select` already carries the latest full-width responsive/mobile improvements and warm orange focus ring.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Source grep confirmed no `type="radio"`, `radiogroup`, `new-role-access`, or `edit-role-access` remains in `kelola-akses.tsx`.
  - Production deploy version: `bcdbd276-5ce8-43c1-93a0-8521ceb6a58a`.
  - Live mobile QA on `/dashboard/kelola-akses` confirmed 0 radio inputs, add dropdown width 300px, edit dialog dropdown width 316px, and no horizontal overflow.
  - Vision QA on `/tmp/role-dropdown-add-mobile.png` confirmed `Role Akses` is a themed dropdown, not radio cards, and matches the warm UI.

## 2026-05-27 — Kelola Akses add-user modal

- User requested `Tambah Akses Pengguna` no longer appear as an inline form; it should be opened from a `Tambah Akses` button and rendered in a modal.
- Patched `src/routes/dashboard/kelola-akses.tsx`:
  - Removed the inline add-access form card.
  - Added a full-width mobile / auto desktop `Tambah Akses` button in the `Daftar Akses Pengguna` card header.
  - Added `showAddModal`, `openAddModal`, and `closeAddModal` state flow.
  - Added a themed warm/glass modal containing username input, role dropdown, `Batal`, and `Simpan Akses` buttons.
  - Add modal resets username and selected role on open/close and closes after successful add save.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `1b788a46-0f9e-433a-bbc1-ab7843e30cd0`.
  - Live mobile browser QA on `/dashboard/kelola-akses` confirmed no inline `admin-access-username` input before opening the modal, one `Tambah Akses` button at 300px width, one dialog after click, one modal input, role dropdown at 316px, and `Batal`/`Simpan Akses` buttons at 316px.
  - Vision QA on `/tmp/add-access-modal-mobile.png` confirmed the modal matches the warm UI and the old inline add form is not visible behind the modal.

## 2026-05-27 — Dashboard menu toolbar/dropdown unification

- User reported dashboard menu controls, especially dropdowns like `Hari Ini` and `Pilih Tahun` in `Manajemen Antrean`, still looked like they collided with menu hero content and did not match the warm/glass UI theme.
- Patched shared `src/components/ui/select.tsx`:
  - Select trigger now defaults to warm/glass styling: rounded 0.95rem, cream translucent background, peach border, soft shadow, warm orange focus ring, themed chevron.
  - Select dropdown content now uses matching warm/glass surface, rounded 1rem, peach border, and warm highlighted items.
- Patched menu toolbar placement:
  - `src/routes/dashboard/index.tsx`: hero filter controls moved into a rounded warm/glass control well with a responsive grid; refresh button uses the orange gradient theme.
  - `src/routes/dashboard/antrean.tsx`: `Hari Ini`, `Pilih Tahun`, and `Perbarui Data` moved into the same themed control well so they no longer visually collide with hero text.
  - `src/routes/dashboard/analisis.tsx`: period dropdown, refresh, CSV, and JSON controls moved into a themed control well with consistent spacing.
  - `src/routes/dashboard/semua-antrean.tsx`: search input, refresh button, status segmented control, and page-size dropdown received warm/glass styling; desktop filter row now wraps to avoid off-screen controls.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `a10a447b-72c5-4ea4-a389-8d9c9046b4cb`.
  - Live QA covered mobile 390x844 and desktop 1366x900 across `/dashboard`, `/dashboard/antrean`, `/dashboard/semua-antrean`, `/dashboard/analisis`, and `/dashboard/kelola-akses`.
  - Mobile QA confirmed no horizontal overflow (`bodyWidth == htmlWidth == 390`) and controls are full-width where expected: dashboard/antrean hero controls 282px, semua-antrean filter controls 332px, kelola-akses table controls 300px.
  - Desktop QA confirmed no horizontal overflow (`bodyWidth == htmlWidth == 1366`) and all checked controls remain within viewport; previously off-screen page-size dropdown in `Semua Antrean` now ends at x=1303 within viewport.
  - Vision QA on `/tmp/toolbar-mobile-antrean.png` confirmed `Manajemen Antrean` dropdowns and refresh button are cleanly grouped inside a themed warm/glass control well without colliding with text.

## 2026-05-27 — Autonomous UI audit: Manajemen Antrean status tabs

- User requested autonomous/continuous follow-up and mandated `.ai` tracking with <=10 files and no subfolders.
- Re-read and summarized all `.ai` files first; folder already contains exactly 10 markdown files and no subfolders, so no compaction was required.
- Autonomous audit finding: after dashboard toolbar/dropdown unification, the `Manajemen Antrean` status tab strip still used the older default grey `rounded-md bg-muted` segmented-control style and did not fully match the warm/glass visual language.
- Patched `src/routes/dashboard/antrean.tsx`:
  - Replaced the status tab strip with a warm/glass grid container using peach border, translucent cream surface, rounded 1rem corners, blur, and soft warm shadow.
  - Active status tab now uses the same orange gradient accent as primary dashboard CTAs.
  - Inactive tabs now use warm brown text and warm hover surface.
  - Converted the tab layout to `grid-cols-4` on mobile so all statuses are visible at once without partial clipping.
  - Shortened the canceled status label from `Dibatalkan` to `Batal` while preserving the full title/copy `Antrean Dibatalkan` in the content card.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production build passed after clearing stale build processes.
  - Deploy version: `a671c373-5fe9-489c-96d9-c54db6cf88fe`.
  - Live browser QA on 390x844 mobile confirmed no horizontal overflow (`bodyWidth == htmlWidth == 390`).
  - Tab geometry: `Menunggu`, `Sedang Dilayani`, `Selesai`, and `Batal` all render at 80px width with right edge <=361px.
  - Vision QA on `/tmp/antrean-tabs-mobile-grid.png` confirmed all four tabs are fully visible, evenly distributed, not clipped, and visually aligned with the warm/glass theme.
- Operational note: two earlier deploy/build attempts timed out or were killed because stale `bun run build` / `vinxi build` subprocesses were still running. After killing stale processes and rebuilding from clean `.vinxi/.output`, build and deploy completed normally.

## 2026-05-27 — Display pills dark-mode contrast fix

- User reported the `Auto update` and `Media PST` pills in `Tampilan Antrean` looked wrong/weird in dark mode.
- Patched `src/routes/tampilan-antrean.tsx`:
  - `Auto update`: updated dark-mode border, background, and text colors to higher-contrast values (`dark:border-emerald-300/65`, `dark:bg-emerald-800/30`, `dark:text-emerald-200`).
  - `Media PST`: updated dark-mode border and text colors for better contrast (`dark:border-white/50`, `dark:text-[#FFD9BC]`).
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `607425e5-3240-4975-a061-ead98d0e49c6`.
  - Dark-mode QA on `/tampilan-antrean` (`1366x900`, `emulateMedia colorScheme=dark`) returned pill computed styles:
    - `Auto update`: `rgb(167, 243, 208)` on `rgba(6, 95, 70, 0.3)`, border `rgba(110, 231, 183, 0.65)`.
    - `Media PST`: `rgb(255, 217, 188)` on `rgba(255, 255, 255, 0.7)`, border `rgba(255, 255, 255, 0.5)`.
  - Vision QA on `/tmp/display-pills-dark.png` confirmed both pills are readable and no longer washed out in dark mode.

## 2026-05-27 — Display pill Media PST dark-mode correction

- User reported `Media PST` pill in `Tampilan Antrean` still looked incorrect in dark mode after earlier pill contrast patch.
- Root cause: `Media PST` pill was using `bg-white/70` with `dark:bg-white/18`, and the translucent white background did not read well against the dark video header.
- Patched `src/routes/tampilan-antrean.tsx`:
  - Changed `Media PST` dark-mode surface to a warm brown translucent background: `dark:bg-[#3A2114]/60`.
  - Changed dark-mode border to warm peach accent: `dark:border-[#FFD9BC]/70`.
  - Kept the earlier dark-mode text color `dark:text-[#FFD9BC]`.
- Validation:
  - `bunx tsc --noEmit` passed.
  - Production deploy version: `3e1c9eaa-49a1-4c55-abc0-ac4920d276cc`.
  - Dark-mode browser QA on mobile `390x844` (`/tampilan-antrean?qa=media-pill`) returned computed styles:
    - `color: rgb(255, 217, 188)`
    - `backgroundColor: rgba(58, 33, 20, 0.6)`
    - `borderColor: rgba(255, 217, 188, 0.7)`
  - Vision QA on `/tmp/media-pill-dark-mobile.png` confirmed `Media PST` is now clearly readable, not washed out, and visually consistent with the `Auto update` pill on the dark header.
