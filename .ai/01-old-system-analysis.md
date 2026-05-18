# Old System Analysis: bbbb-antrean (Sistem Antrean PST BPS Buton Selatan)

## Overview

A queue management system (Sistem Antrean Pelayanan Statistik Terpadu) for BPS Kabupaten Buton Selatan. Built with **Next.js 15 (App Router)**, **React 19**, **Prisma ORM**, **PostgreSQL**, **NextAuth.js v4**, **Tailwind CSS v4**, and **shadcn/ui** components (Radix UI).

---

## 1. Full Folder Structure (Source Only)

```
bbbb-antrean/
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── postcss.config.mjs
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│       ├── 20250509223627_init/migration.sql
│       ├── 20250514043503_tetet/migration.sql
│       ├── 20250521144343_add_queue_type/migration.sql
│       └── migration_lock.toml
├── public/
│   ├── antrean_dark.png
│   ├── antrean_light.png
│   ├── icon_pst.png
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   ├── window.svg
│   └── qrcodes/
│       └── pst-qrcode.png
├── src/
│   ├── middleware.ts
│   ├── styles/
│   │   └── theme-tokens.css
│   ├── types/
│   │   └── next-auth.d.ts
│   ├── generated/
│   │   └── prisma/  (auto-generated Prisma client)
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── prisma.ts
│   │   ├── utils.ts
│   │   ├── env-checker.ts
│   │   └── reminder-service.ts
│   ├── components/
│   │   ├── auth/
│   │   │   └── auth-provider.tsx
│   │   ├── dashboard/
│   │   │   └── notifications-dropdown.tsx
│   │   ├── enhanced-ui/
│   │   │   ├── theme-colors-showcase.tsx
│   │   │   └── theme-usage-examples.tsx
│   │   ├── ui/
│   │   │   ├── alert.tsx
│   │   │   ├── all-queues-skeleton.tsx
│   │   │   ├── analytics-skeleton.tsx
│   │   │   ├── auth-loading-skeleton.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── dashboard-skeleton.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── form.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── navigation-skeleton.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── qrcode-skeleton.tsx
│   │   │   ├── queue-management-skeleton.tsx
│   │   │   ├── select.tsx
│   │   │   ├── services-management-skeleton.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── sonner.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── table-skeleton.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── ui-showcase-skeleton.tsx
│   │   │   ├── user-info-skeleton.tsx
│   │   │   ├── users-management-skeleton.tsx
│   │   │   └── visitor-form-skeleton.tsx
│   │   ├── client-only-time.tsx
│   │   ├── client-timestamp.tsx
│   │   ├── enhanced-theme-toggle.tsx
│   │   ├── loading-transition.tsx
│   │   ├── theme-provider.tsx
│   │   └── theme-toggle.tsx
│   └── app/
│       ├── globals.css
│       ├── icon_pst.png
│       ├── layout.tsx
│       ├── page.tsx                          (Login page)
│       ├── queue-display/
│       │   └── page.tsx                      (Public queue display)
│       ├── visitor-form/
│       │   ├── middleware.ts
│       │   ├── skeleton.tsx
│       │   ├── visitor-form-select.tsx
│       │   ├── [uuid]/page.tsx               (Visitor form with dynamic UUID)
│       │   └── preload/
│       │       ├── page.tsx
│       │       └── [uuid]/page.tsx
│       ├── dashboard/
│       │   ├── layout.tsx                    (Sidebar + nav)
│       │   ├── page.tsx                      (Dashboard stats)
│       │   ├── queue/
│       │   │   ├── page.tsx                  (Queue management)
│       │   │   └── page-with-skeleton.tsx
│       │   ├── all-queues/
│       │   │   └── page.tsx                  (All queues view)
│       │   ├── analytics/
│       │   │   └── page.tsx                  (Analytics/reports)
│       │   ├── users/
│       │   │   └── page.tsx                  (User management - SUPERADMIN only)
│       │   ├── services/
│       │   │   └── page.tsx                  (Service management - SUPERADMIN only)
│       │   ├── qrcode/
│       │   │   └── page.tsx                  (QR code display)
│       │   └── ui-showcase/
│       │       ├── layout.tsx
│       │       └── page.tsx                  (UI theme showcase/dev tool)
│       └── api/
│           ├── auth/[...nextauth]/route.ts
│           ├── health/route.ts
│           ├── dashboard/stats/route.ts
│           ├── queue/
│           │   ├── route.ts                  (GET queues by status)
│           │   ├── all/route.ts              (GET all queues)
│           │   └── [id]/
│           │       ├── serve/route.ts        (POST - start serving)
│           │       ├── complete/route.ts     (POST - mark complete)
│           │       ├── cancel/route.ts       (POST - cancel queue)
│           │       └── remind-skd/route.ts   (POST - send SKD reminder)
│           ├── queue-display/
│           │   ├── route.ts                  (GET public display data)
│           │   └── admins/route.ts           (GET admin list for display)
│           ├── services/
│           │   ├── route.ts                  (GET/POST services)
│           │   └── [id]/route.ts             (GET/PATCH/DELETE service)
│           ├── users/
│           │   ├── route.ts                  (GET/POST users)
│           │   └── [id]/route.ts             (PATCH/DELETE user)
│           ├── notifications/
│           │   ├── route.ts                  (GET/POST notifications)
│           │   └── [id]/route.ts             (POST mark as read)
│           ├── analytics/
│           │   ├── route.ts                  (GET analytics data)
│           │   └── export/route.ts           (GET export CSV/JSON)
│           └── visitor-form/
│               ├── [uuid]/route.ts           (GET - validate QR, generate temp UUID)
│               ├── services/route.ts         (GET - available services for visitor)
│               ├── submit/route.ts           (POST - submit visitor form)
│               ├── skd/route.ts              (POST - update SKD status)
│               └── track/route.ts            (GET - track queue status)
```

---

## 2. All Routes/Pages

### Public Pages (No Auth Required)
| Route | Description |
|-------|-------------|
| `/` | Login page (redirects to `/dashboard` if authenticated) |
| `/visitor-form/[uuid]` | Visitor form (redirected via preload) |
| `/visitor-form/preload?uuid=...` | Preload page before visitor form |
| `/visitor-form/preload/[uuid]` | Preload with UUID in path |
| `/queue-display` | Public queue display screen (TV/monitor) |

### Protected Pages (Auth Required)
| Route | Description | Allowed Roles |
|-------|-------------|---------------|
| `/dashboard` | Dashboard with stats overview | ADMIN, SUPERADMIN |
| `/dashboard/queue` | Queue management (serve/complete/cancel) | ADMIN, SUPERADMIN |
| `/dashboard/all-queues` | View all queues (all statuses) | ADMIN, SUPERADMIN |
| `/dashboard/analytics` | Analytics and reports | ADMIN, SUPERADMIN |
| `/dashboard/users` | User/admin management | SUPERADMIN only |
| `/dashboard/services` | Service management | SUPERADMIN only |
| `/dashboard/qrcode` | QR code display/management | ADMIN, SUPERADMIN |
| `/dashboard/ui-showcase` | UI theme showcase (dev tool) | ADMIN, SUPERADMIN |

---

## 3. UI Components List

### Base UI Components (shadcn/ui - Radix based)
- `alert.tsx` - Alert component
- `avatar.tsx` - Avatar component
- `badge.tsx` - Badge/tag component
- `button.tsx` - Button with variants (CVA)
- `card.tsx` - Card with Header/Content/Footer
- `checkbox.tsx` - Checkbox input
- `dialog.tsx` - Modal dialog
- `dropdown-menu.tsx` - Dropdown menu
- `form.tsx` - Form with react-hook-form integration
- `input.tsx` - Text input
- `label.tsx` - Form label
- `popover.tsx` - Popover component
- `select.tsx` - Select dropdown
- `skeleton.tsx` - Loading skeleton
- `sonner.tsx` - Toast notifications (Sonner)
- `switch.tsx` - Toggle switch
- `table.tsx` - Data table
- `tabs.tsx` - Tab navigation
- `textarea.tsx` - Textarea input

### Skeleton Components (Loading States)
- `all-queues-skeleton.tsx`
- `analytics-skeleton.tsx`
- `auth-loading-skeleton.tsx`
- `dashboard-skeleton.tsx`
- `navigation-skeleton.tsx`
- `qrcode-skeleton.tsx`
- `queue-management-skeleton.tsx`
- `services-management-skeleton.tsx`
- `table-skeleton.tsx`
- `ui-showcase-skeleton.tsx`
- `user-info-skeleton.tsx`
- `users-management-skeleton.tsx`
- `visitor-form-skeleton.tsx`

### Custom Components
- `auth/auth-provider.tsx` - NextAuth SessionProvider wrapper
- `dashboard/notifications-dropdown.tsx` - Real-time notifications dropdown
- `enhanced-ui/theme-colors-showcase.tsx` - Theme color display
- `enhanced-ui/theme-usage-examples.tsx` - Theme usage examples
- `client-only-time.tsx` - Client-side time rendering (avoid hydration mismatch)
- `client-timestamp.tsx` - Client-side timestamp
- `enhanced-theme-toggle.tsx` - Enhanced dark/light toggle
- `loading-transition.tsx` - Page transition loading
- `theme-provider.tsx` - next-themes provider
- `theme-toggle.tsx` - Simple dark/light mode toggle

### Page-Level Components
- `visitor-form/visitor-form-select.tsx` - Service selection in visitor form
- `visitor-form/skeleton.tsx` - Visitor form loading skeleton

---

## 4. Business Logic Summary

### Core Business Flow

1. **QR Code Scanning**: Visitors scan a static QR code displayed at the office
2. **UUID Validation**: System validates the static UUID against `QRCode` table
3. **Temp Link Generation**: A dynamic UUID is generated with 1-hour expiry, stored in `TempVisitorLink`
4. **Visitor Form**: Visitor fills in name, phone, institution (optional), email (optional), selects a service, and chooses queue type (ONLINE/OFFLINE)
5. **Queue Creation**: System creates a `Visitor` record and a `Queue` record with auto-incrementing daily queue number (resets each day)
6. **Queue Tracking**: Visitor can track their queue status via the temp UUID
7. **Admin Queue Management**: Admins serve queues (WAITING → SERVING → COMPLETED or CANCELED)
8. **SKD Reminder**: Admins can send WhatsApp reminders to visitors to fill SKD (Survei Kebutuhan Data) form
9. **Notifications**: Real-time notifications for queue events (new queue, serving, completed, canceled, SKD filled)
10. **Analytics**: Dashboard with stats, service distribution, queue type distribution, admin performance, time analysis, daily trends

### Queue State Machine
```
WAITING → SERVING → COMPLETED
   ↓         ↓
CANCELED  CANCELED
```

### Queue Number Logic
- Resets to 1 each day
- Auto-increments based on the highest queue number created today
- Format displayed: `#<number>-<DDMM>` (e.g., `#5-1405`)

### Data Change Detection (Polling)
- Uses SHA-256/MD5 hash comparison for efficient polling
- Client sends last known hash, server compares and returns `hasChanges` flag
- Applied to: queue list, dashboard stats, notifications, queue display, visitor tracking

### WhatsApp Integration
- Two modes: Direct link (`wa.me`) and Bot API
- Bot API flow: Generate token → Check number exists → Send message
- Used for SKD survey reminders

---

## 5. API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| * | `/api/auth/[...nextauth]` | Public | NextAuth.js handler (login/logout/session) |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/stats` | Required | Queue counts, averages, with hash-based change detection |

### Queue Management
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/queue?status=&hash=&dateFilter=` | Required | Get queues by status (default: WAITING, today) |
| GET | `/api/queue/all?hash=` | Required | Get all queues (no status filter) |
| POST | `/api/queue/[id]/serve` | Required | Start serving a queue (WAITING → SERVING) |
| POST | `/api/queue/[id]/complete` | Required | Complete a queue (SERVING → COMPLETED) |
| POST | `/api/queue/[id]/cancel` | Required | Cancel a queue (WAITING/SERVING → CANCELED) |
| POST | `/api/queue/[id]/remind-skd` | Required | Generate WhatsApp SKD reminder link |

### Queue Display (Public-ish)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/queue-display?adminId=&dateFilter=` | None | Get currently serving + next queue |
| GET | `/api/queue-display/admins` | None | Get list of admins for display filter |

### Services
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/services?status=` | Required | List services (optional status filter) |
| POST | `/api/services` | Required | Create new service |
| GET | `/api/services/[id]` | Required | Get service by ID |
| PATCH | `/api/services/[id]` | Required | Update service (name, status) |
| DELETE | `/api/services/[id]` | Required | Delete service |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | SUPERADMIN | List all users |
| POST | `/api/users` | SUPERADMIN | Create new user |
| PATCH | `/api/users/[id]` | SUPERADMIN | Update user (name, username, password) |
| DELETE | `/api/users/[id]` | SUPERADMIN | Delete user |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications?hash=` | Required | Get unread notifications (with hash) |
| POST | `/api/notifications` | Required | Mark all notifications as read |
| POST | `/api/notifications/[id]` | Required | Mark single notification as read |

### Analytics
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics?startDate=` | Required | Get analytics data (summary, distributions, trends) |
| GET | `/api/analytics/export?startDate=&format=` | Required | Export data as JSON or CSV |

### Visitor Form (Public)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/visitor-form/[uuid]` | None | Validate static QR UUID, generate temp UUID |
| GET | `/api/visitor-form/services` | None* | Get active services (requires valid x-visitor-uuid header) |
| POST | `/api/visitor-form/submit` | None | Submit visitor form, create queue |
| POST | `/api/visitor-form/skd` | None | Update SKD filled status |
| GET | `/api/visitor-form/track` | None* | Track queue status (requires x-visitor-uuid header) |

### Health
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | None | System health check (DB, WhatsApp, API) |

---

## 6. Auth Flow

### Technology
- **NextAuth.js v4** with JWT strategy
- **Credentials Provider** (username + password)
- **bcryptjs** for password hashing
- **PrismaAdapter** for user lookup

### Login Flow
1. User submits username/password on `/` (login page)
2. `signIn("credentials", {...})` calls NextAuth
3. `authorize()` in auth config:
   - Finds user by username in DB
   - Compares password with bcrypt
   - Returns user object (id, name, username, role)
4. JWT callback stores id, username, role in token
5. Session callback exposes id, name, username, role in session
6. On success, redirect to `/dashboard`

### Session Configuration
- Strategy: **JWT** (not database sessions)
- Max age: **24 hours** (1 day)
- Secret: `NEXTAUTH_SECRET` env variable
- Custom pages: signIn → `/`, signOut → `/`

### Middleware Protection
- File: `src/middleware.ts`
- Public paths: `/`, `/visitor-form/**`
- Protected: everything else (redirects to `/` if no token)
- Authenticated users on `/` → redirect to `/dashboard`
- Visitor form UUID redirect: `/visitor-form/[uuid]` → `/visitor-form/preload?uuid=[uuid]`
- Excluded from middleware: `/api/**`, `/_next/**`, `/qrcodes/**`, `/sitemap.xml`, `/robots.txt`

### Token Structure (JWT)
```typescript
{
  id: string;       // User UUID
  name: string;     // Display name
  username: string; // Login username
  role: Role;       // "SUPERADMIN" | "ADMIN"
}
```

---

## 7. Roles and Permissions

### Roles (Enum)
- `SUPERADMIN` - Full system access
- `ADMIN` - Queue operations access

### Permission Matrix

| Feature | ADMIN | SUPERADMIN |
|---------|-------|------------|
| View Dashboard | ✅ | ✅ |
| Manage Queue (serve/complete/cancel) | ✅ | ✅ |
| View All Queues | ✅ | ✅ |
| View Analytics | ✅ | ✅ |
| View QR Code | ✅ | ✅ |
| Send SKD Reminder | ✅ | ✅ |
| Manage Users (CRUD) | ❌ | ✅ |
| Manage Services (CRUD) | ❌ | ✅ |
| Complete any queue (not own) | ❌ | ✅ |
| Cancel any serving queue | ❌ | ✅ |

### Authorization Rules
- **Serve queue**: Any authenticated admin can serve a WAITING queue
- **Complete queue**: Only the admin who is serving it, OR a SUPERADMIN
- **Cancel queue**: 
  - WAITING: Any authenticated admin
  - SERVING: Only the serving admin OR SUPERADMIN
- **User CRUD**: SUPERADMIN only; cannot modify/delete other SUPERADMIN accounts
- **Service CRUD**: Authenticated (any role can read, but UI restricts to SUPERADMIN)

---

## 8. Database Schema (Tables Referenced in Code)

### Database: PostgreSQL (`db_bbbb`)

### Enums
```sql
Role: SUPERADMIN, ADMIN
QueueStatus: WAITING, SERVING, COMPLETED, CANCELED
ServiceStatus: ACTIVE, INACTIVE
QueueType: ONLINE, OFFLINE
```

### Tables

#### User
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| username | TEXT | UNIQUE |
| password | TEXT | bcrypt hash |
| name | TEXT | |
| role | Role | default ADMIN |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |

#### Service
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| name | TEXT | |
| status | ServiceStatus | default ACTIVE |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |

#### Visitor
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| name | TEXT | |
| phone | TEXT | |
| institution | TEXT | nullable |
| email | TEXT | nullable |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |

#### Queue
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| queueNumber | INTEGER | daily auto-increment |
| status | QueueStatus | default WAITING |
| queueType | QueueType | default OFFLINE |
| visitorId | TEXT | FK → Visitor.id |
| serviceId | TEXT | FK → Service.id |
| adminId | TEXT | FK → User.id, nullable |
| startTime | TIMESTAMP | nullable (set on serve) |
| endTime | TIMESTAMP | nullable (set on complete/cancel) |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |
| tempUuid | TEXT | UNIQUE, nullable |
| filledSKD | BOOLEAN | default false |
| trackingLink | TEXT | UNIQUE, nullable |

**Indexes**: visitorId, serviceId, adminId

#### QRCode
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| staticUuid | TEXT | UNIQUE |
| path | TEXT | file path to QR image |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |

#### TempVisitorLink
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| uuid | TEXT | UNIQUE |
| expiresAt | TIMESTAMP | 1 hour from creation |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |
| used | BOOLEAN | default false |

#### Notification
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT (UUID) | PK, default uuid() |
| type | TEXT | e.g. NEW_QUEUE, QUEUE_SERVING, QUEUE_COMPLETED, QUEUE_CANCELED, SKD_FILLED, REMINDER_SENT |
| title | TEXT | |
| message | TEXT | |
| isRead | BOOLEAN | default false |
| createdAt | TIMESTAMP | default now() |
| updatedAt | TIMESTAMP | auto |
| userId | TEXT | FK → User.id, nullable (null = visible to all) |

**Index**: userId

### Relationships
```
User 1──∞ Queue (as admin)
User 1──∞ Notification
Service 1──∞ Queue
Visitor 1──∞ Queue
```

### Seed Data
- 1 SUPERADMIN: username `superadmin`, password `superadmin`
- 11 ADMINs: username `admin1`-`admin11`, password = username
- 3 Services: "Perpustakaan", "Konsultasi Statistik", "Rekomendasi Statistik"
- 1 QR Code with static UUID from env

---

## 9. Environment Variables Used

| Variable | Usage | Location |
|----------|-------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Prisma, `.env` |
| `NEXTAUTH_SECRET` | JWT signing secret | NextAuth, middleware |
| `NEXT_PUBLIC_AUTH_URL` | Base URL for the app (used in QR code generation) | Seed script, client |
| `NEXT_PUBLIC_STATIC_UUID` | Static UUID for QR code | Seed script, QR validation |
| `NEXT_PUBLIC_WA_API_URL` | WhatsApp Bot API base URL | reminder-service, env-checker |
| `NEXT_PUBLIC_WA_ADMIN_KEY` | WhatsApp Bot admin API key | reminder-service, env-checker |

### Values in .env (development)
```
DATABASE_URL="postgresql://root:@localhost:5432/db_bbbb"
NEXTAUTH_SECRET="your-super-secret-key-for-next-auth"
NEXT_PUBLIC_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_STATIC_UUID="kqfjA8A8OkW0lPtT"
NEXT_PUBLIC_WA_API_URL=http://localhost:3015
NEXT_PUBLIC_WA_ADMIN_KEY=buselkab-bps-admin
```

---

## 10. Key Technical Patterns

### Polling with Hash-Based Change Detection
Most data-fetching endpoints support a `hash` query parameter. The server generates a hash of the response data and compares it with the client's last-known hash. If unchanged, `hasChanges: false` is returned, allowing the client to skip re-rendering.

### Prisma Client Usage
- Shared singleton instance in `src/lib/prisma.ts` (used by most API routes)
- Some visitor-form routes create their own `PrismaClient()` instance and call `$disconnect()` in `finally` blocks (inconsistent pattern)

### Notification System
- In-app notifications stored in DB
- Created on: new queue, queue serving, queue completed, queue canceled, SKD filled, reminder sent
- Polled by client with hash-based change detection
- Notifications with `userId: null` are visible to all admins

### Theme System
- `next-themes` for dark/light mode
- Custom CSS tokens in `src/styles/theme-tokens.css`
- Separate logo images for dark/light modes

### Form Validation
- Client-side: `zod` schemas + `react-hook-form` + `@hookform/resolvers`
- Server-side: Manual validation in API routes (no shared schema)

### Date Handling
- `date-fns` for formatting
- Queue numbers reset daily
- Date filters: "today" (default) or "all"
- Timezone: Server local time (no explicit timezone handling)

---

## 11. Dependencies Summary

### Core
- `next` ^15.3.2 (with Turbopack dev)
- `react` / `react-dom` ^19.0.0
- `prisma` ^6.7.0 (ORM)
- `next-auth` ^4.24.11 (Authentication)

### UI
- `tailwindcss` ^4
- `@radix-ui/*` (multiple primitives)
- `class-variance-authority` ^0.7.1
- `clsx` + `tailwind-merge`
- `lucide-react` ^0.508.0 (icons)
- `recharts` ^2.15.3 (charts)
- `sonner` ^2.0.3 (toasts)
- `next-themes` ^0.4.6

### Utilities
- `bcryptjs` ^3.0.2 (password hashing)
- `date-fns` ^4.1.0 (date formatting)
- `uuid` ^11.1.0 (UUID generation)
- `zod` ^3.24.4 (validation)
- `react-hook-form` ^7.56.3
- `qrcode` ^1.5.4 (QR generation)
- `nodemailer` ^7.0.3 (email - appears unused in current code)
- `html-pdf` ^3.0.1 (PDF generation - appears unused in current code)
- `nanoid` (tracking link generation - imported in submit route)

---

## 12. Migration Notes for TanStack Start + SolidJS

### Key Considerations
1. **Auth**: Replace NextAuth.js with a SolidJS-compatible auth solution (e.g., custom JWT or lucia-auth)
2. **API Routes**: Convert Next.js API routes to TanStack Start server functions or API routes
3. **Prisma**: Can be reused as-is (database-agnostic ORM)
4. **UI Components**: All Radix-based components need SolidJS equivalents (e.g., Kobalte)
5. **Forms**: Replace react-hook-form with SolidJS form handling (e.g., modular-forms)
6. **State Management**: Replace React useState/useEffect with SolidJS signals/effects
7. **Routing**: Replace Next.js App Router with TanStack Router
8. **Middleware**: Implement equivalent auth guards in TanStack Start middleware
9. **Polling**: Can keep hash-based polling pattern, or upgrade to WebSockets/SSE
10. **Theme**: Replace next-themes with a SolidJS theme solution
