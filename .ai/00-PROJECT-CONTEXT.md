# PROJECT CONTEXT — Antrean PST TANS

**Last updated:** 2026-05-21  
**Compacted from:** 160 files in `.ai/` folder

---

## Project Identity

- **Project:** `antrean-pst-tans`
- **Purpose:** Modern rebuild/migration of BPS Buton Selatan PST queue system
- **Domain:** https://antrean.buseldata.com
- **Source directory:** `/mnt/c/laragon/www/antrean-pst-tans`
- **Build/deploy mirror:** `/root/antrean-build`
- **Old repo reference:** `/mnt/c/laragon/www/bbbb-antrean`

---

## Tech Stack

- **Framework:** TanStack Start + SolidJS
- **Deployment:** Cloudflare Workers
- **Database:** Dual PostgreSQL (Supabase for app data + legacy DB for auth identity)
- **ORM:** Drizzle
- **Build tool:** Bun (mandatory - never use npm/npx)
- **Styling:** Tailwind CSS + Flowbite patterns
- **Package manager:** Bun/bunx only

---

## Essential Commands

### Development
```bash
# Install dependencies
bun install

# Start dev server (port 3000)
bun run dev

# Type check
bunx tsc --noEmit

# Lint
bun run lint
```

### Database
```bash
# Open Drizzle Studio
bun run db:studio

# Generate migrations
bun run db:generate

# Push schema
bun run db:push
```

### Build
```bash
# Build for production
bun run build
```

### Deployment (Full Process)
```bash
# Sync to build directory
rsync -a --delete \
  --exclude 'node_modules' \
  --exclude '.output' \
  --exclude '.wrangler' \
  /mnt/c/laragon/www/antrean-pst-tans/ \
  /root/antrean-build/

# Build in deploy directory
cd /root/antrean-build
bun run build

# Deploy to Cloudflare Workers
bunx wrangler deploy .output/server/index.mjs --assets .output/public
```

### Cloudflare
```bash
# Check auth
bunx wrangler whoami

# View live logs
bunx wrangler tail

# Rollback
bunx wrangler rollback <version-id>
```

---

## Non-Negotiable Rules

### Route Inventory & RBAC Matrix

**Public routes (no auth):**
- `/` - Login page
- `/queue-display` - Public queue display
- `/service-rating` - Public service rating form
- `/visitor-form/[uuid]` - Visitor form
- `/visitor-form/preload`, `/visitor-form/preload/[uuid]`, `/visitor-form/track`

**Protected routes (auth required):**
- `/dashboard` - Dashboard landing (SUPERADMIN sees extra cards)
- `/dashboard/queue` - Queue management (all authenticated users)
- `/dashboard/all-queues` - All queues view (all authenticated users)
- `/dashboard/analytics` - Analytics (all authenticated users)
- `/dashboard/notifications` - Notifications (all authenticated users)
- `/dashboard/qrcode` - QR code generator (all authenticated users)
- `/dashboard/wa-bot` - WA Bot config (all authenticated users)
- `/dashboard/videos` - Video management (all authenticated users)
- `/dashboard/staff-performance` - Staff performance metrics (all authenticated users)
- `/dashboard/ui-showcase` - UI showcase (all authenticated users)

**SUPERADMIN-only routes:**
- `/dashboard/services` - Service CRUD (RBAC: SUPERADMIN only)
- `/dashboard/users` - User management (RBAC: SUPERADMIN only)

**RBAC Implementation:** Client-side only (Show components). No server-side route guards. See security finding in troubleshooting doc.

---

## Protected Areas (DO NOT MODIFY)
1. **Authentication logic** - Dual-database pattern is complex and working
2. **User/Role CRUD** - Current logic must be preserved
3. **WA Bot configuration** - Intentional feature with config menu
4. **Backend APIs** - No breaking changes without coordination
5. **Database schema** - Changes must be coordinated

### Development Constraints
1. Work autonomously and continuously until real checkpoint/blocker
2. Read and understand `.ai` notes before continuing development
3. Record meaningful findings, decisions, patches, builds, deploys in `.ai`
4. For old-repo migration work, compare old and new before patching
5. Old repo UI is visual source of truth unless conflicts with newer requirements
6. **NO polling/auto-refresh** - Data refresh only from manual refresh or DB mutations
7. Preserve two-database design for users/roles
8. Preserve WA Bot secret/config/server logic during visual sweeps
9. Use Flowbite Dropdown instead of native select where practical
10. Keep UI polished: dark-mode borders soft, readable contrast, not generic/AI-built
11. Use SVG icons, not emojis
12. **NEVER overwrite `.env` with write_file** - use targeted patch only if absolutely necessary
13. Secrets must NEVER be written into notes

### File Operation Rules
1. **Chunked write protocol mandatory:** Max 350 lines per operation, recommended 300 lines
2. Use surgical edits for existing files - change only what's needed
3. Never rewrite entire files
4. Split large files into multiple operations

---

## Known Safe Deviations from Old Repo

These differences are intentional and approved:
- Modern UI framework (SolidJS vs old stack)
- Cloudflare Workers deployment (vs traditional hosting)
- Dual-database pattern for auth (vs single DB)
- No auto-refresh/polling (intentional UX decision)
- Flowbite patterns (vs old UI components)

---

## Project Structure

```
src/
├── routes/              # File-based routing
│   ├── index.tsx        # Public login page
│   ├── login.tsx        # Login (alternate)
│   ├── queue-display.tsx # Public queue display
│   ├── service-rating.tsx # Public service rating form
│   ├── visitor-form/    # Visitor form flow
│   │   ├── [uuid].tsx
│   │   ├── preload.tsx
│   │   ├── preload/[uuid].tsx
│   │   └── track.tsx
│   └── dashboard/       # Protected dashboard routes
│       ├── index.tsx    # Dashboard landing
│       ├── queue.tsx    # Queue management
│       ├── all-queues.tsx
│       ├── analytics.tsx
│       ├── services.tsx
│       ├── users.tsx
│       ├── notifications.tsx
│       ├── wa-bot.tsx
│       ├── qrcode.tsx
│       ├── videos.tsx   # Video management (NEW)
│       ├── staff-performance.tsx # Staff metrics (NEW)
│       └── ui-showcase.tsx
├── components/
│   ├── ui/              # Reusable UI components
│   ├── layout/          # Sidebar, topbar, dashboard layout
│   └── queue/           # Queue-specific components
├── lib/                 # Utilities and helpers
│   ├── constants.ts     # Centralized branding constants (NEW)
│   ├── auth-context.tsx
│   ├── utils.ts
│   └── jakarta-date.ts
└── server/              # Server-side code
    └── api/             # API handlers
```

---

## Environment Variables

Required in `.env`:
- `DATABASE_URL` - Old database (Supabase) pooler connection
- `DIRECT_URL` - Old database direct connection
- `JWT_SECRET` - JWT signing secret
- `SUPABASE_URL` - Old Supabase project URL
- `SUPABASE_ANON_KEY` - Old Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Old Supabase service role key
- `NEW_DATABASE_URL` - New database connection
- `NEW_SUPABASE_ANON_KEY` - New Supabase anon key
- `NEW_SUPABASE_SERVICE_ROLE_KEY` - New Supabase service role key
- `CLOUDFLARE_ACCOUNT_ID` - Cloudflare account ID
- `CLOUDFLARE_API_TOKEN` - Cloudflare API token

Template available in `.env.example` at project root.

---

## Documentation at Project Root

- `README.md` - Quick start and navigation
- `CONTRIBUTING.md` - Development guidelines
- `CHANGELOG.md` - Version history
- `QUICK-REFERENCE.md` - Common commands
- `.env.example` - Environment template
- `.gitignore` - Git ignore rules

---

## What Should Reopen Work

Work should only resume when:
1. User reports specific bug with reproduction steps
2. User provides new requirement with clear acceptance criteria
3. Evidence of regression in live deployment
4. Concrete mobile/responsive break found with screenshot evidence
5. Security vulnerability discovered
6. Performance issue measured and documented

Do NOT reopen work for:
- Speculative improvements
- "Might be better if..." suggestions without evidence
- Cosmetic changes without user feedback
- Refactoring without clear benefit
- Documentation-only changes (unless critical gap found)

---

**This file contains the authoritative project context. All development must follow these rules.**
