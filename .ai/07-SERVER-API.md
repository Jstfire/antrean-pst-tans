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
