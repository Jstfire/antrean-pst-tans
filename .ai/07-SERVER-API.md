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
