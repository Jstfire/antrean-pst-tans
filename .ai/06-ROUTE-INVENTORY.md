# ROUTE INVENTORY

**Last updated:** 2026-05-23 01:35 UTC

---

## Public Routes (no auth required)

| Route | Purpose | SEO Meta | OG Tags |
|-------|---------|----------|---------|
| `/` | Landing/Login redirect | ✅ | ✅ |
| `/login` | Authentication | ✅ | ✅ |
| `/queue-display` | Public queue status (TV) | ✅ | ✅ |
| `/service-rating` | Visitor feedback form | ✅ | ✅ |
| `/track/:code` | Queue tracking | ❌ | ❌ |

## Dashboard Routes (auth required)

| Route | Purpose | Title | Full-width |
|-------|---------|-------|------------|
| `/dashboard` | Landing stats | ✅ | ✅ |
| `/dashboard/queue` | Queue management | ✅ | ✅ |
| `/dashboard/all-queues` | All queues list | ✅ | ✅ |
| `/dashboard/analytics` | Analytics charts | ✅ | ✅ |
| `/dashboard/services` | Service management (SUPERADMIN) | ✅ | ✅ |
| `/dashboard/users` | User management (SUPERADMIN) | ✅ | ✅ |
| `/dashboard/notifications` | Notifications | ✅ | ✅ |
| `/dashboard/videos` | Video management | ✅ | ✅ |
| `/dashboard/qrcode` | QR Code display | ✅ | ✅ |
| `/dashboard/wa-bot` | WA Bot config | ✅ | ✅ |
| `/dashboard/staff-performance` | Staff performance | ✅ | ✅ |
| `/dashboard/ui-showcase` | UI component showcase | ✅ | ✅ |

## Total Routes: 17 (5 public + 12 dashboard)


## 2026-05-25 Indonesian URI Aliases

English legacy routes are kept for backward compatibility, but UI/internal navigation now prefers Indonesian aliases:

| Indonesian Route | Legacy Route | Purpose |
|------------------|--------------|---------|
| `/dashboard/antrean` | `/dashboard/queue` | Queue management |
| `/dashboard/semua-antrean` | `/dashboard/all-queues` | All queues list |
| `/dashboard/kode-qr` | `/dashboard/qrcode` | QR Code display |
| `/dashboard/analisis` | `/dashboard/analytics` | Analytics charts |
| `/dashboard/kinerja-petugas` | `/dashboard/staff-performance` | Staff performance |
| `/dashboard/admin` | `/dashboard/users` | User/admin management |
| `/dashboard/layanan` | `/dashboard/services` | Service management |
| `/dashboard/video` | `/dashboard/videos` | Video management |
| `/dashboard/pengaturan-skd` | `/dashboard/skd-settings` | SKD configuration |
| `/tampilan-antrean` | `/queue-display` | Public queue display |
| `/penilaian-layanan` | `/service-rating` | Public service rating |
| `/form-pengunjung/akses-publik` | `/visitor-form/public-access` | Public visitor form |
| `/form-pengunjung/lacak` | `/visitor-form/track` | Public queue tracking |
| `/form-pengunjung/preload` | `/visitor-form/preload` | Visitor form preload |


## 2026-05-25 Legacy URI Removal

Legacy English route files were removed after user clarified they must not remain accessible. Current preferred routes are Indonesian only (except common `dashboard` and `wa-bot`): `/dashboard/antrean`, `/dashboard/semua-antrean`, `/dashboard/kode-qr`, `/dashboard/analisis`, `/dashboard/kinerja-petugas`, `/dashboard/admin`, `/dashboard/layanan`, `/dashboard/video`, `/dashboard/pengaturan-skd`, `/dashboard/notifikasi`, `/tampilan-antrean`, `/penilaian-layanan`, `/form-pengunjung/akses-publik`, `/form-pengunjung/lacak`, and `/form-pengunjung/preload`.

## 2026-05-25 — Continuous cleanup of legacy URI comments

- Read `.ai`; confirmed exactly 10 files and no subfolders.
- Repo audit found no tracked sensitive files beyond safe `.env.example`.
- Removed remaining internal code comments that still referred to legacy `/queue-display`; comments now refer to `/tampilan-antrean`.
- Remaining matches for legacy strings are intentional: `robots.txt` disallows old public paths, and API module names like `service-ratings` remain English implementation names rather than public URIs.
- `bunx tsc --noEmit` passed.
