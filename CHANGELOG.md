# Changelog

All notable changes to Sistem Antrean PST will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Fixed
- Restored the public `Video Informasi` section on `/queue-display` and seeded the requested YouTube video (`L86LTnOeXQE`).
- Fixed `/dashboard/videos` access so authenticated dashboard admins can add/manage display videos after auth hydration.


### Added
- SEO meta descriptions for `/login` route and all visitor-form routes (track, preload, [uuid])
- Open Graph meta tags for 3 public pages (index, queue-display, service-rating)
- Twitter Card meta tags for 3 public pages (index, queue-display, service-rating)
- `robots.txt` — allows public routes, disallows dashboard/api
- `sitemap.xml` — 4 public URLs (/, /login, /queue-display, /service-rating)
- `APP_SUBTITLE` constant for sidebar subtitle
- `public/favicon.ico` generated from `icon_pst.png`
- `public/manifest.webmanifest` — PWA manifest with name, theme color, maskable icons
- `entry-server.tsx`: theme-color meta, apple-touch-icon, manifest link
- All aria-labels localized to Indonesian (Ganti tema)

### Changed
- Documentation compacted from 160 files to 10 files in `.ai/` folder (zero context loss)
- All root docs (README, CONTRIBUTING, QUICK-REFERENCE) updated to reference new `.ai/` structure
- Removed 4 unused dependencies (@tanstack/solid-query, date-fns-tz, rollup-plugin-visualizer, tinymce)
- Removed dead file `src/routes/__root.tsx`
- Dashboard index page now has `<Title>` tag
- `as any` type cast replaced with proper type-safe error return in service-ratings API
- All `.ai/` documentation synchronized with current state

### Fixed
- `analytics.tsx`: missing `handleRefresh` function + unclosed Select wrapper div
- `service-rating.tsx`: `useSearchParams` returns `string | string[]` — normalize all params
- `videos.tsx`: `result.error?.message` instead of `result.error` (object not string)
- `staff-performance.tsx`: use new `getAllAdminRatingStats()` + remove `import.meta.env.DEV`
- `queue-display.tsx`: SolidJS `Show` typing — `when={!videoError() ? currentVideo() : null}`
- `service-ratings.ts`: add `getAllAdminRatingStats()` for staff performance dashboard
- TypeScript: 0 errors (`bunx tsc --noEmit` fully clean)
- Security headers added and live-verified: HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- Raw gray Tailwind classes replaced with design tokens in topbar, DataTable, and notifications
- Textarea focus ring aligned with warm brown theme token (`#C96B2C`)
- Accessible Suspense fallback added to root app shell
- Dropdown menu semantics improved with `role="menu"` / `role="menuitem"` in queue-display and topbar user menu
- Custom queue/all-queues modals now expose `role="dialog"` and `aria-modal="true"` for assistive tech
- Dashboard skip-to-content link added, `main#main-content` landmark created, sidebar navigation labelled, and 11px sidebar text raised to `text-xs` for WCAG readability
- Remaining sub-12px text classes replaced with `text-xs` in topbar notification badge, sidebar footer, and visitor-form selected badge; source now has zero `text-[10px]` / `text-[11px]` matches
- `aria-live="polite"` added to queue-display live update areas (Antrean Berikutnya + Sedang Dilayani)
- `aria-label` added to icon-only Edit/Delete buttons in videos dashboard
- `navigator.clipboard.writeText` wrapped in try/catch in queue + all-queues to surface errors via toast instead of silent failure
- Sensitive `console.log` statements removed from `auth.ts` (were logging username + password length even in dev mode)
- Remaining auth debug logs that exposed username removed from `auth.ts` (auth_lookup_query + role_lookup_failed)
- Hardcoded JWT secret fallback removed from `src/lib/auth.ts`; replaced with fail-fast `getJWTSecret()` that throws if `JWT_SECRET` env is missing
- Auth cookies now include `Max-Age` matching JWT expiry: access token 15m (900s), refresh token 7d (604800s)
- Root `ErrorBoundary` added to `app.tsx` with generic Indonesian fallback UI and reload button; prevents blank screen on unhandled render errors
- `iframe` in queue-display now has `sandbox="allow-scripts allow-same-origin allow-presentation"` to restrict embedded video permissions
- `window.open` for WhatsApp reminder now passes `noopener,noreferrer` to prevent tab-napping
- Queue custom date filter labels now use `for`/`id` linkage for WCAG form label association
- All-queues pagination icon buttons now include Indonesian `aria-label` values for screen readers
- Users, Videos, and WA Bot forms now have explicit `for`/`id` or grouped radio/checkbox label associations for WCAG compliance
- DataTable search input now has an explicit accessible name; Users role checkboxes now reference role names with `aria-labelledby`
- Mobile sidebar backdrop is now a labelled `button` instead of a clickable `div`, improving keyboard/screen-reader semantics
- Remaining server auth `console.log` statements and unused legacy auth lookup helper removed from `auth.ts`; server/routes console scan now clean
- Staff performance CSV export params now use exported `StaffPerformanceExportParams` instead of `any` for stricter route typing
- Sidebar logo and QR Code images now include explicit dimensions plus async decoding; QR Code loading timeout now clears on cleanup to avoid stale timer updates
- WA Bot message auto-dismiss timer and Service Rating post-submit redirect timer now clear on route cleanup to avoid stale state/navigation after unmount
- Queue, All Queues, and Analytics toast auto-dismiss timers now clear/restart safely on cleanup to prevent stale state updates
- Notifications, Staff Performance, Services, and Users toast auto-dismiss timers now also clear/restart safely on cleanup
- UI Showcase toast timer now clears on cleanup as the final dashboard timer sweep item
- Video management delete action now uses an accessible in-app confirmation dialog instead of native `confirm()`
- Services action icon buttons now have row-specific accessible labels for toggle, edit, and delete actions
- Security headers now include `X-Permitted-Cross-Domain-Policies`, `X-DNS-Prefetch-Control`, and `Cross-Origin-Opener-Policy` in both static `_headers` and SSR route rules
- UI Card and Skeleton prop definitions now use type aliases instead of empty interfaces, clearing the remaining ESLint errors
- Shared UI/layout components now remove unused imports, reducing ESLint warnings from 26 to 21
- Route modules now remove unused imports, reducing ESLint warnings from 21 to 18
- Remaining ESLint warnings are cleared; `bun run lint` now reports 0 errors and 0 warnings
- Visible UI overhaul foundation: ambient gradient backgrounds, glass dashboard shell, redesigned login split hero, redesigned public queue board header/cards/empty states, and upgraded rounded card/button system
- Internal dashboard hero-surface overhaul: dashboard landing, analytics, QR code, and WA Bot now use glass gradient header sections, stronger hierarchy, and wider responsive content rhythm
- Dashboard operations surface refresh: queue, all-queues, services, users, videos, staff performance, and notifications now use PST glass hero sections and wider responsive content rhythm
- Public visitor/feedback surface polish: service rating, visitor tracking, and QR visitor form now use PST ambient gradients, glass cards, warm selected states, and clearer feedback surfaces

## [2.0.0] - 2026-05-21

### Added
- Video management system (YouTube/Google Drive playlist for queue-display)
- Service rating system (1-5 stars + text feedback from visitors)
- Staff performance dashboard (metrics, best staff quarterly calculation)
- CSV/DOCX/PDF export for staff performance data
- Print-friendly CSS for all 11 dashboard pages
- SEO meta descriptions for 3 public pages (login, queue-display, service-rating)
- Centralized branding constants (`src/lib/constants.ts`: ORG_NAME, ORG_FULL, APP_NAME, APP_TITLE, APP_SHORT)
- MetaTitle added to analytics page

### Changed
- All hardcoded organization/app strings replaced with centralized constants (fully rebrandable)
- All page Title tags use consistent APP_SHORT suffix
- Production debug logging gated behind isDev() helper
- Period type in staff performance export aligned to 'month' | 'quarter' | 'year'

### Removed
- 4 unused dependencies: @tanstack/solid-query, date-fns-tz, rollup-plugin-visualizer, tinymce

### Security
- Server auth debug logs now dev-only (no production log leaks)
- Client console.error gated behind import.meta.env.DEV

### Accessibility
- WCAG 2 compliance pass: 9 routes patched (ARIA alerts, dark mode badges, menu roles)
- All buttons verified to have aria-labels

### Deployment
- 13 successful deployments (#18-30) to Cloudflare Workers
- 100% deployment success rate
- Latest version: `130cdb1f-4fe3-4665-adc3-ba22675c57b9` (Deploy #45)
- Live at: https://antrean.buseldata.com

## [1.0.0] - 2026-05-20

### Added
- Complete frontend visual overhaul (11 batches)
- Dark mode support with theme toggle
- Responsive design for mobile devices
- WCAG 2 compliant accessibility improvements
- Comprehensive UI component library
- Visual design system with consistent patterns

### Changed
- Typography hierarchy refined across all pages
- Shadow system updated to warm, natural shadows
- Border styling refined with opacity-based approach
- Dialog overlays warmed for better visual consistency
- Color palette adjusted for human-made feel
- Stat card values and shadows consistency sweep

### Fixed
- Accessibility: Added aria-label to WA Bot toggle switch
- Dark mode: Theme toggle now works correctly
- Responsive: Mobile layout verified and working

### Documentation
- 10 documentation files in `.ai/` folder (compacted from 160, zero context loss)
- Complete implementation logs for all 11 batches
- Live browser QA verification with screenshots
- Comprehensive project context and rules
- Development guide with coding standards
- Visual patterns design system reference
- Troubleshooting guide
- Deployment checklist and process

### Deployment
- 45 successful deployments to Cloudflare Workers
- 100% deployment success rate
- Latest version: `130cdb1f-4fe3-4665-adc3-ba22675c57b9` (Deploy #45)
- Live at: https://antrean.buseldata.com

### Technical
- Built with TanStack Start + SolidJS
- Dual PostgreSQL databases (Supabase + Neon)
- Deployed on Cloudflare Workers
- Styled with Tailwind CSS + Flowbite patterns
- Package manager: Bun

---

## Version History

### Batch Breakdown

**Batch 1: Foundation Components**
- Shell layout refinement
- Typography system
- Button components
- Form components
- Card components

**Batch 2: Public Routes + Dashboard Landing**
- Login page polish
- Queue display page polish
- Dashboard landing page polish

**Batch 3: Queue Management**
- Queue management page complete overhaul

**Batch 4: All Queues**
- All queues page complete overhaul

**Batch 5: Analytics**
- Analytics page complete overhaul

**Batch 6: Services**
- Services page complete overhaul

**Batch 7: Users**
- Users management page complete overhaul

**Batch 8: Notifications**
- Notifications page complete overhaul

**Batch 9: WA Bot**
- WA Bot configuration page complete overhaul

**Batch 10: QR Code**
- QR Code page complete overhaul

**Batch 11: Consistency Sweep**
- Stat card values and shadows consistency fixes

**Post-Program Work**
- Responsive audit (0 issues found)
- Accessibility audit (1 fix deployed)
- Console audit (0 issues found)
- Localization audit (already Indonesian)
- Dependency security audit (findings documented)
- Live browser QA (light + dark mode verified)
- Documentation suite creation (155 files)

---

## Notes

- All changes follow chunked write protocol (max 350 lines per operation)
- All deployments verified with live browser testing
- Complete documentation available in `.ai/` folder
- See `148-MASTER-NAVIGATION-INDEX-2026-05-20.md` for full documentation index

---

**For detailed implementation logs, see `.ai/` folder documentation.**
