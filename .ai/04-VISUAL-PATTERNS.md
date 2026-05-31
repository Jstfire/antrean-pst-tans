# VISUAL PATTERNS — Design System Reference

**Compacted from:** `145-VISUAL-CHANGELOG-2026-05-20.md` and related implementation notes

---

## Design Goals

Target visual quality for this project:
- Human-made feel, not generic/AI-template look
- WCAG 2 readable contrast
- Warm, soft visual language
- Clean typography hierarchy
- Soft dark-mode borders (never harsh black/gray)
- Consistent spacing and depth
- Flowbite-style interaction patterns

---

## Typography System

### Page Titles
Use:
```tsx
class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]"
```

Why:
- More refined than `text-2xl font-bold`
- Better optical balance
- Strong but not aggressive hierarchy

### Page Subtitles / Descriptions
Use:
```tsx
class="text-[0.8125rem] leading-relaxed text-muted-foreground"
```

Why:
- 13px equivalent sits between xs and sm
- Improved readability for supporting text

### Card Titles
Use:
```tsx
class="text-base font-medium"
```

Why:
- Better proportion than `text-lg font-semibold`
- Keeps hierarchy subtle and polished

### Body / Secondary Text
Use:
```tsx
class="text-sm leading-relaxed"
```

### Stat Card Values
Use:
```tsx
class="text-2xl font-semibold"
```

---

## Shadow System

### Standard Card Shadow
Use:
```tsx
class="shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]"
```

### Hover Card Shadow
Use:
```tsx
class="hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]"
```

### Dialog / Elevated Surface Shadow
Use:
```tsx
class="shadow-[0_8px_32px_-12px_rgba(36,24,16,0.4)]"
```

Why warm shadows:
- Feels more natural than neutral black shadows
- Matches beige/orange/warm palette better
- Reduces “template UI” feeling

---

## Border System

### Cards
Use:
```tsx
class="border border-input/80"
```

### Dialogs / Important Containers
Use:
```tsx
class="border border-input/90"
```

### Inputs
Use:
```tsx
class="border-input"
```

### Focused Inputs
Use clear, accessible focus ring/border:
```tsx
class="focus:border-ring focus:ring-ring/20"
```

Dark mode rule:
- Never use harsh `border-black` or overly strong gray borders
- Borders should stay visible but soft

---

## Card Pattern

Preferred card shell:
```tsx
<div class="rounded-lg border border-input/80 bg-card p-6 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
  {/* content */}
</div>
```

Hoverable variant:
```tsx
<div class="rounded-lg border border-input/80 bg-card p-6 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-shadow hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
  {/* content */}
</div>
```

---

## Layout & Spacing

### Page Container
Use:
```tsx
class="space-y-6"
```

### Grid Gaps
Use:
```tsx
class="gap-6"
```

### Card Padding
Use:
```tsx
class="p-6"
```

### Form Vertical Spacing
Use:
```tsx
class="space-y-4"
```

### Section Rhythm
Common vertical rhythm:
- Major sections: `space-y-6`
- Smaller internal blocks: `space-y-4`
- Dense groups: `space-y-2`

---

## Buttons

### Primary Button
Use:
```tsx
class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
```

### Secondary / Outline Button
Keep outline soft and readable:
```tsx
class="border border-input bg-background hover:bg-accent hover:text-accent-foreground"
```

Rules:
- Avoid oversized buttons unless primary CTA truly needs emphasis
- Maintain consistent heights across button groups
- Use SVG icons, never emojis

---

## Forms

### Inputs
Rules:
- Inputs must be opaque enough in dark mode
- Borders visible but soft
- Labels clear and compact
- Error text readable and not overly saturated

### Selects / Dropdowns
Preference:
- Use Flowbite Dropdown pattern instead of native select where practical

Reason:
- Better visual consistency with rest of SolidJS UI
- More controllable dark mode styling

---

## Dialogs / Modals

Rules:
- Warm overlay tint preferred over cold flat gray
- Surface should feel elevated but not heavy
- Border slightly stronger than standard cards
- Maintain generous padding and clean title hierarchy

Dialog shell baseline:
```tsx
class="rounded-xl border border-input/90 bg-popover p-6 shadow-[0_8px_32px_-12px_rgba(36,24,16,0.4)]"
```

---

## Tables / Data Views

Rules:
- Clear row separation
- Avoid cramped actions column
- Keep filters organized and intentional
- Prefer one filter area/panel over scattered controls
- No messy header-level filter clutter unless explicitly justified

For this user specifically:
- DataTable filters should prefer a single Filter button/panel
- Dropdown values per filterable column
- Avoid per-column header filter inputs by default

---

## Dark Mode Rules

Non-negotiable:
- No glassy transparent dropdowns
- No harsh black borders
- No muddy low-contrast inputs
- No washed-out muted text that harms readability

Dark mode should feel:
- Opaque
- Soft
- Warm-neutral
- WCAG readable
- Polished, not gimmicky

---

## Route-Level Patterns Applied

Applied across these routes:
- `login.tsx`
- `queue-display.tsx`
- `dashboard/index.tsx`
- `dashboard/queue.tsx`
- `dashboard/all-queues.tsx`
- `dashboard/analytics.tsx`
- `dashboard/services.tsx`
- `dashboard/users.tsx`
- `dashboard/notifications.tsx`
- `dashboard/wa-bot.tsx`
- `dashboard/qrcode.tsx`

---

## Things to Avoid

Do NOT introduce:
- Generic SaaS template styling
- Excessive whitespace without hierarchy purpose
- Thick scrollbar styling in sidebar
- Native select where polished dropdown is expected
- Emoji icons
- Sharp, cold, gray-black borders in dark mode
- Overly bold headings everywhere
- Inconsistent stat card number sizing

---

## Quick Reference

If adding a new page, start with:
1. `space-y-6` page layout
2. Title: `text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]`
3. Subtitle: `text-[0.8125rem] leading-relaxed text-muted-foreground`
4. Cards: `rounded-lg border border-input/80 bg-card p-6 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]`
5. Buttons: soft, compact, SVG icon-friendly
6. Ensure dark mode readability before shipping

---

**This file is the authoritative visual design reference for future UI work.**

## 2026-05-25 — Light mode video panel color alignment

- User noticed the `Video Informasi` panel looked different in light mode because it was intentionally hardcoded with `bg-black`, dark gradient header, and `text-white` outside of `dark:` variants.
- Updated `/tampilan-antrean` so the video card/header/badges use the same warm light-mode palette as the other queue cards, while preserving the dark-mode styling and leaving the iframe video area itself black.
- Content and color family were preserved; only light/dark class placement was corrected.
- Validation: `bunx tsc --noEmit` passed, production build/deploy passed, Cloudflare version `9fe4b8a7-7aa3-47e9-a729-900736263fdf`.
- Live browser check confirmed light mode title/header text color is warm brown (`rgb(59, 36, 23)`) instead of forced white.

## 2026-05-26 — Video playlist circle size corrected

- User reported the playlist circles on `Video Informasi PST` were too large across all 4 tested viewport sizes.
- Fixed by separating visual dot size from tap target size: button remains 40x40 for mobile accessibility, but inner visual indicator returns to small dot/pill (`8x8`, active `24x8`).
- Validation: `bunx tsc --noEmit` passed; production build passed.
- First deploy attempt hit a transient Cloudflare/Wrangler `fetch failed`; retry succeeded with Cloudflare version `d61e5c20-c4e5-405a-9ac9-1dce8f66288e`.
- Live 4-viewport QA: 360x800, 390x844, 768x1024, and 1366x768 all reported `overflowX=0`, button hit area 40x40, visual dots 24x8 active and 8x8 inactive.

## 2026-05-26 — Tampilan Antrean service/admin typography enlarged

- User reported `Layanan / Konsultasi Statistik` and `Dilayani oleh / Muhammad Ahnaf Raes, S.Tr.Stat.` were still too small on `/tampilan-antrean`.
- Enlarged only the right-side service/admin typography in both `Antrean Berikutnya` and `Sedang Dilayani` cards:
  - `Layanan` label: from `text-xl` to `text-2xl sm:text-3xl` with `font-bold`.
  - Service value: from `text-xl` to `text-2xl sm:text-3xl` with `font-semibold` and tighter leading.
  - `Dilayani oleh` label: from `text-base` to `text-xl sm:text-2xl` with `font-bold`.
  - Admin name: from `text-xl` to `text-2xl sm:text-3xl` with `font-semibold`.
- Content and colors were not changed.
- Validation: `bunx tsc --noEmit` passed; production build/deploy passed; Cloudflare version `4e18dddc-9323-4f78-ae2e-278ca5b22596`.

## 2026-05-26 — Antrean logo follows light/dark mode

- User requested logo assets adapt to light/dark mode; attached/referenced `public/antrean_light.png` and `public/antrean_dark.png`.
- Audited logo usage: login/index desktop logo was reversed (`antrean_dark` in light mode and `antrean_light` in dark mode); mobile logo did not switch with theme.
- Updated `src/routes/index.tsx` and synced `src/routes/login.tsx` so `antrean_light.png` is visible in light mode and `antrean_dark.png` is visible in dark mode; mobile login logo now switches too.
- Existing dashboard sidebar already used `antrean_light.png` in light mode and `antrean_dark.png` in dark mode, so no sidebar change was needed.
- Validation: `bunx tsc --noEmit` passed; production build/deploy passed; Cloudflare version `610e5ad2-0102-439f-b5a7-d9ca6b428a35`.
- Live browser QA on `/login`: light mode shows `/antrean_light.png`; after setting theme to dark and reloading, dark mode shows `/antrean_dark.png`.

## 2026-05-26 — Login theme toggle made explicit

- User requested a dark/light toggle on the login page.
- Login already had a small icon-only toggle, but it was easy to miss; changed it into an explicit pill button with icon plus text.
- The button now shows `Mode Gelap` in light mode and `Mode Terang` in dark mode, with the existing aria labels retained (`Ganti ke mode gelap/terang`).
- Synced `src/routes/index.tsx` and `src/routes/login.tsx` because the project keeps both login entry files mirrored before deploy.
- Validation: `bunx tsc --noEmit` passed; production build/deploy passed; Cloudflare version `1ccfd852-5992-440c-b783-5033cebfdec6`.
- Live browser QA on `/login`: initial state shows `Mode Gelap`; clicking toggles document class to `dark` and text/label changes to `Mode Terang` / `Ganti ke mode terang`.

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
