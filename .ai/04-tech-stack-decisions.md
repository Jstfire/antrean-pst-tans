# Tech Stack Decisions

**Project:** antrean-pst-tans (Queue Management System)
**Date:** 2026-05-18
**Target Platform:** Cloudflare Workers + SolidJS + TanStack Start

---

## 1. Core Framework & Runtime

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Meta-framework | TanStack Start | ^1.120.0 | SolidJS-compatible full-stack framework with file-based routing, server functions, SSR |
| UI Framework | SolidJS | ^1.9.0 | Reactive, fine-grained updates, no virtual DOM overhead — ideal for real-time queue display |
| Router | @tanstack/solid-router | ^1.120.0 | Integrated with TanStack Start, type-safe routing |
| Build/Dev | Vite | ^6.3.0 | Default bundler for TanStack Start, fast HMR |
| Deploy Target | Cloudflare Workers | via wrangler ^3.99.0 | Edge deployment, global low-latency, generous free tier |
| TypeScript | typescript | ^5.7.0 | Strict mode enabled |

### CF Workers Constraints Acknowledged
- No Node.js APIs (no `fs`, `crypto` from node, no `Buffer` — use Web Crypto API)
- 10ms CPU time on free plan (50ms on paid) — keep handlers lean
- No long-lived WebSocket connections on free plan
- 128MB memory limit
- Must use Web-standard APIs (Fetch, Request, Response, crypto.subtle)

---

## 2. Database & ORM

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Database | Supabase PostgreSQL | managed | Full PostgreSQL with realtime capabilities, row-level security, generous free tier |
| ORM | Drizzle ORM | ^0.39.0 | Lightweight, edge-compatible, no code generation step, type-safe SQL |
| Drizzle Kit | drizzle-kit | ^0.30.0 | Migration generation and management |
| DB Driver | @neondatabase/serverless or postgres (via supabase) | ^0.10.0 | HTTP-based driver works in CF Workers (no TCP sockets needed on free plan) |
| Connection | drizzle-orm/neon-http | — | Uses HTTP protocol, no persistent connections needed |

### Why Drizzle over Prisma
- Prisma requires binary engine — incompatible with CF Workers without edge adapter hacks
- Drizzle is ~14KB, runs natively on edge runtimes
- No code generation step — schema IS the type
- SQL-like API is more predictable for complex queries

### Supabase Connection Strategy
- Use **Supabase HTTP API** (via `@supabase/supabase-js`) for realtime features
- Use **Drizzle + neon-serverless driver** for direct SQL queries (Supabase exposes a Neon-compatible connection pooler)
- Connection string: `postgresql://...@db.[project].supabase.co:6543/postgres` (transaction mode pooler)

---

## 3. Authentication

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Auth Strategy | Custom JWT (manual implementation) | — | Full control, CF Workers compatible, no external dependencies |
| JWT Library | jose | ^6.0.0 | Web Crypto API based, works perfectly on CF Workers, no Node.js deps |
| Password Hashing | @noble/hashes (scrypt) | ^1.7.0 | Pure JS, no native bindings, works on CF Workers |
| Session Storage | HTTP-only cookies + JWT | — | Stateless, no session DB needed |

### Why Custom JWT over Auth Libraries
- **lucia-auth**: Deprecated as of March 2025, recommends rolling your own
- **better-auth**: Heavy, many Node.js dependencies, CF Workers support is experimental
- **arctic + oslo**: Good but oslo is deprecated in favor of individual packages
- **Custom JWT with jose**: Battle-tested library (100M+ weekly downloads), designed for edge runtimes, minimal surface area

### Auth Flow Design
1. Login: POST credentials → validate against DB → hash compare with @noble/hashes
2. Issue: Sign JWT with `jose` using Web Crypto (HS256 or ES256)
3. Store: Set HTTP-only, Secure, SameSite=Strict cookie
4. Verify: Middleware decodes JWT on every request, attaches user to context
5. Refresh: Short-lived access token (15min) + longer refresh token (7 days) in separate cookie
6. Logout: Clear cookies

### Token Structure
```typescript
{
  sub: string;       // User ID (UUID)
  name: string;      // Display name
  username: string;  // Login username
  role: "SUPERADMIN" | "ADMIN";
  iat: number;       // Issued at
  exp: number;       // Expiry
}
```

---

## 4. Validation

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Schema Validation | Valibot | ^1.0.0 | Tree-shakeable (90% smaller than Zod), edge-optimized, same DX as Zod |

### Why Valibot over Zod
- **Bundle size**: Valibot ~1-2KB per schema vs Zod ~14KB minimum. Critical for CF Workers' CPU time limits.
- **Tree-shaking**: Valibot is fully modular — only imported validators are bundled
- **Performance**: Faster validation execution (less CPU time on edge)
- **API similarity**: Nearly identical DX to Zod — easy migration
- **TanStack Form integration**: Supported via `@tanstack/valibot-form-adapter`

### Usage Pattern
```typescript
import * as v from 'valibot';

const LoginSchema = v.object({
  username: v.pipe(v.string(), v.minLength(3)),
  password: v.pipe(v.string(), v.minLength(6)),
});

// Shared between client and server (isomorphic)
```

---

## 5. UI Components

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Headless UI Primitives | @kobalte/core | ^0.13.0 | SolidJS-native accessible components (equivalent to Radix UI) |
| Overlay/Animation | corvu | ^0.6.0 | Drawer, dialog animations, tooltips for SolidJS |
| Data Tables | @tanstack/solid-table | ^8.21.0 | Headless table with sorting, filtering, pagination |
| Icons | lucide-solid | ^0.469.0 | Same icon set as old system (lucide-react → lucide-solid) |
| Styling | Tailwind CSS | ^4.1.0 | Utility-first, same as old system |
| Class Utilities | clsx + tailwind-merge | ^2.1.1 / ^3.0.0 | Conditional classes + deduplication |
| Class Variants | class-variance-authority | ^0.7.1 | Component variant definitions (same as old system) |
| Toast Notifications | @kobalte/core (Toast) | — | Built into Kobalte, no extra dependency |
| Charts | solid-chartjs (chart.js) | ^4.0.0 | Lighter than recharts, works with SolidJS |
| WYSIWYG Editor | TinyMCE | ^7.0.0 | As specified in requirements |
| Theme | Custom (CSS variables + signal) | — | Simple dark/light toggle with SolidJS signal + localStorage |

### Component Architecture
- Build a local `src/components/ui/` library (like shadcn pattern but for SolidJS)
- Use Kobalte primitives + Tailwind styling
- No copy-paste from shadcn — build SolidJS equivalents with same visual design

---

## 6. Forms

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Form Library | @tanstack/solid-form | ^1.0.0 | Type-safe, integrates with TanStack ecosystem, supports Valibot |
| Form Adapter | @tanstack/valibot-form-adapter | ^1.0.0 | Connects Valibot schemas to TanStack Form |

### Why TanStack Form over @modular-forms/solid
- Same ecosystem as router/start — consistent APIs
- First-class Valibot support
- Server-side validation integration with TanStack Start server functions
- Active development and maintenance

---

## 7. Real-Time Updates

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Primary Strategy | Smart Polling (hash-based) | — | Works on CF Workers free plan, proven pattern from old system |
| Enhancement | Supabase Realtime (client-side) | @supabase/supabase-js ^2.49.0 | WebSocket from client → Supabase directly (bypasses CF Workers) |

### Strategy Details

#### Option A: Smart Polling (Default — guaranteed to work)
- Keep the hash-based polling pattern from the old system
- Client sends last-known hash → server compares → returns `hasChanges: boolean`
- Polling intervals:
  - Queue display (public TV): 3 seconds
  - Admin queue management: 5 seconds
  - Dashboard stats: 10 seconds
  - Notifications: 10 seconds

#### Option B: Supabase Realtime (Enhancement — client-direct)
- Client subscribes directly to Supabase Realtime channels
- No CF Workers involvement for real-time — connection is client ↔ Supabase
- Use for: queue status changes, new queue notifications
- Fallback to polling if Supabase connection drops

#### Implementation Plan
1. Start with smart polling (Phase 1) — simple, reliable, no extra infra
2. Add Supabase Realtime as progressive enhancement (Phase 2)
3. Client detects support and upgrades automatically

### Why NOT Server-Sent Events (SSE) on CF Workers
- CF Workers can stream responses, but free plan has 30-second timeout
- Would need reconnection logic every 30s — essentially becomes polling
- Added complexity for minimal benefit over smart polling

### Why NOT WebSocket via CF Durable Objects
- Requires paid plan ($5/mo minimum)
- Added complexity (Durable Objects are a separate programming model)
- Overkill for this use case — queue updates every few seconds is fine

---

## 8. State Management

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Server State | @tanstack/solid-query | ^5.75.0 | Caching, background refetch, optimistic updates |
| Client State | SolidJS Signals (built-in) | — | Fine-grained reactivity, no extra library needed |
| Global State | SolidJS Context + createStore | — | For auth state, theme, sidebar state |

### State Architecture
```
┌─────────────────────────────────────────┐
│  Server State (@tanstack/solid-query)    │
│  - Queue data, services, users, stats   │
│  - Auto-refetch with polling intervals  │
│  - Optimistic updates for mutations     │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│  Client State (Signals + Context)        │
│  - Auth session (from cookie/JWT)       │
│  - Theme preference (dark/light)        │
│  - UI state (sidebar, modals, filters)  │
│  - Form state (managed by TanStack Form)│
└─────────────────────────────────────────┘
```

### Why No External State Library (Redux, Zustand equivalent)
- SolidJS signals ARE the state management — they're reactive by default
- TanStack Query handles all server state (90% of app state)
- Remaining client state is minimal — signals + context is sufficient
- Adding a state library would be over-engineering

---

## 9. Error Handling

| Layer | Choice | Rationale |
|-------|--------|-----------|
| API Errors | Structured error responses | Consistent `{ success: false, error: { code, message, details? } }` |
| Client Errors | TanStack Query error boundaries | Automatic retry, error states per query |
| Validation Errors | Valibot flatten() | Returns field-level errors for form display |
| Unexpected Errors | SolidJS ErrorBoundary | Catches render errors, shows fallback UI |
| HTTP Errors | Custom error classes | `AppError`, `AuthError`, `ValidationError`, `NotFoundError` |

### Error Response Format
```typescript
// Success
{ success: true, data: T }

// Error
{ 
  success: false, 
  error: { 
    code: "VALIDATION_ERROR" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "INTERNAL_ERROR",
    message: string,
    details?: Record<string, string[]>  // field-level validation errors
  } 
}
```

### Error Handling Flow
1. Server function throws → TanStack Start catches → returns structured error
2. TanStack Query receives error → updates query state → component renders error UI
3. Validation errors → displayed inline on form fields
4. Auth errors → redirect to login
5. Network errors → TanStack Query retries (3 attempts with exponential backoff)

---

## 10. Logging & Monitoring

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Server Logging | console.log (structured JSON) | — | CF Workers captures console output in dashboard/wrangler tail |
| Log Format | JSON structured logs | — | `{ level, message, timestamp, requestId, ...context }` |
| Error Tracking | Sentry (optional, Phase 2) | @sentry/cloudflare ^9.0.0 | CF Workers SDK available, but adds bundle size |
| Client Logging | Console (dev) / silent (prod) | — | No client-side error reporting in Phase 1 |

### Why Simple Console Logging
- CF Workers has built-in log streaming (`wrangler tail`)
- Cloudflare dashboard shows request logs, errors, CPU time
- No need for external logging service in Phase 1
- Structured JSON format allows future integration with any log aggregator

### Log Utility
```typescript
const log = {
  info: (msg: string, ctx?: object) => console.log(JSON.stringify({ level: 'info', msg, ...ctx, ts: Date.now() })),
  warn: (msg: string, ctx?: object) => console.warn(JSON.stringify({ level: 'warn', msg, ...ctx, ts: Date.now() })),
  error: (msg: string, ctx?: object) => console.error(JSON.stringify({ level: 'error', msg, ...ctx, ts: Date.now() })),
};
```

---

## 11. Date & Time Handling

| Layer | Choice | Version | Rationale |
|-------|--------|---------|-----------|
| Date Library | date-fns | ^4.1.0 | Tree-shakeable, same as old system, well-known API |
| Timezone | date-fns-tz | ^3.0.0 | Explicit WITA (UTC+8) handling |

### Timezone Strategy
- Store all timestamps in UTC in database
- Display in WITA (Asia/Makassar, UTC+8) — BPS Buton Selatan timezone
- Queue number reset: based on WITA midnight, not UTC midnight
- Use `date-fns-tz` for conversion at display layer

---

## 12. Utilities & Misc

| Library | Version | Purpose |
|---------|---------|---------|
| nanoid | ^5.1.0 | Short unique IDs for tracking links, temp UUIDs |
| uuid (crypto.randomUUID) | Web API | UUID generation (native in CF Workers, no library needed) |
| qrcode | ^1.5.4 | QR code generation (for admin QR management) |
| @noble/hashes | ^1.7.0 | SHA-256 hashing for polling change detection + password hashing |

### CF Workers Native APIs Used (No Libraries Needed)
- `crypto.randomUUID()` — UUID generation
- `crypto.subtle.digest('SHA-256', ...)` — Hashing for change detection
- `Response`, `Request`, `Headers` — HTTP primitives
- `URL`, `URLSearchParams` — URL parsing
- `TextEncoder`, `TextDecoder` — String encoding
- `structuredClone()` — Deep cloning

---

## 13. Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| wrangler | ^3.99.0 | CF Workers CLI (dev server, deploy, tail logs) |
| pnpm | ^9.15.0 | Package manager (fast, disk-efficient) |
| eslint | ^9.18.0 | Linting (flat config) |
| @typescript-eslint/* | ^8.22.0 | TypeScript ESLint rules |
| prettier | ^3.5.0 | Code formatting |
| prettier-plugin-tailwindcss | ^0.6.11 | Tailwind class sorting |
| vitest | ^3.0.0 | Unit/integration testing |
| @solidjs/testing-library | ^0.8.0 | Component testing |
| playwright | ^1.50.0 | E2E testing (Phase 2) |

---

## 14. Environment Variables

```env
# Database (Supabase)
DATABASE_URL="postgresql://postgres.[project]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres"
SUPABASE_URL="https://[project].supabase.co"
SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."  # Server-side only

# Auth
JWT_SECRET="[random-64-char-hex]"
JWT_REFRESH_SECRET="[random-64-char-hex]"

# App
APP_URL="https://antrean-pst.pages.dev"  # or custom domain
STATIC_QR_UUID="kqfjA8A8OkW0lPtT"

# WhatsApp Integration
WA_API_URL="https://wa-api.example.com"
WA_ADMIN_KEY="buselkab-bps-admin"

# Cloudflare (set via wrangler secret)
# JWT_SECRET, JWT_REFRESH_SECRET, SUPABASE_SERVICE_ROLE_KEY → stored as CF secrets
```

---

## 15. Deployment Architecture

```
┌──────────────┐     ┌─────────────────────┐     ┌──────────────────┐
│   Browser    │────▶│  Cloudflare Workers  │────▶│    Supabase      │
│  (SolidJS)  │     │  (TanStack Start)    │     │  (PostgreSQL)    │
│              │     │                      │     │                  │
│  - UI        │     │  - SSR              │     │  - Database      │
│  - Routing   │     │  - API routes       │     │  - Realtime      │
│  - Polling   │     │  - Auth middleware  │     │  - Storage (opt) │
└──────────────┘     └─────────────────────┘     └──────────────────┘
       │                                                   ▲
       │              Supabase Realtime (Phase 2)          │
       └──────────────────────────────────────────────────┘
```

### Deploy Strategy
- **Cloudflare Pages** with Workers integration (not standalone Workers)
- Pages handles static assets (SolidJS client bundle, images)
- Workers handles SSR + API routes
- Single `wrangler.toml` configuration
- Preview deployments on PRs via Cloudflare Pages

---

## 16. Complete package.json Dependencies (Planned)

```json
{
  "dependencies": {
    "@kobalte/core": "^0.13.0",
    "@noble/hashes": "^1.7.0",
    "@supabase/supabase-js": "^2.49.0",
    "@tanstack/solid-form": "^1.0.0",
    "@tanstack/solid-query": "^5.75.0",
    "@tanstack/solid-router": "^1.120.0",
    "@tanstack/solid-table": "^8.21.0",
    "@tanstack/start": "^1.120.0",
    "@tanstack/valibot-form-adapter": "^1.0.0",
    "chart.js": "^4.4.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "corvu": "^0.6.0",
    "date-fns": "^4.1.0",
    "date-fns-tz": "^3.0.0",
    "drizzle-orm": "^0.39.0",
    "@neondatabase/serverless": "^0.10.0",
    "jose": "^6.0.0",
    "lucide-solid": "^0.469.0",
    "nanoid": "^5.1.0",
    "qrcode": "^1.5.4",
    "solid-chartjs": "^1.3.0",
    "solid-js": "^1.9.0",
    "tailwind-merge": "^3.0.0",
    "tinymce": "^7.0.0",
    "valibot": "^1.0.0"
  },
  "devDependencies": {
    "@solidjs/testing-library": "^0.8.0",
    "@typescript-eslint/eslint-plugin": "^8.22.0",
    "@typescript-eslint/parser": "^8.22.0",
    "drizzle-kit": "^0.30.0",
    "eslint": "^9.18.0",
    "prettier": "^3.5.0",
    "prettier-plugin-tailwindcss": "^0.6.11",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.7.0",
    "vite": "^6.3.0",
    "vitest": "^3.0.0",
    "wrangler": "^3.99.0"
  }
}
```

---

## 17. Decision Summary Table

| Decision Area | Choice | Key Reason |
|---------------|--------|------------|
| Framework | TanStack Start + SolidJS | Type-safe full-stack, SolidJS reactivity |
| Database | Supabase PostgreSQL + Drizzle | Edge-compatible ORM, managed DB with realtime |
| Auth | Custom JWT with jose | CF Workers native, no Node.js deps |
| Validation | Valibot | 90% smaller than Zod, tree-shakeable |
| UI | Kobalte + corvu + Tailwind | SolidJS-native accessible primitives |
| Forms | TanStack Form + Valibot | Ecosystem consistency, type-safe |
| Real-time | Smart polling → Supabase Realtime | Proven pattern first, enhance later |
| State | TanStack Query + SolidJS signals | Server state cached, client state reactive |
| Errors | Structured responses + ErrorBoundary | Consistent API, graceful UI fallbacks |
| Logging | Structured console (JSON) | CF Workers native, zero overhead |
| Dates | date-fns + date-fns-tz | Tree-shakeable, explicit timezone |
| Deploy | Cloudflare Pages + Workers | Static + SSR in one platform |

---

## 18. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| TanStack Start SolidJS adapter maturity | Pin versions, monitor releases, have Vite fallback plan |
| CF Workers CPU time limits (10ms free) | Keep handlers lean, use Drizzle (fast queries), consider paid plan if needed |
| Supabase free tier limits (500MB DB, 2GB bandwidth) | Sufficient for BPS office queue system (~100 visitors/day) |
| @noble/hashes scrypt performance on edge | Use reasonable cost parameters (N=16384), benchmark during dev |
| SolidJS ecosystem smaller than React | Core needs covered by Kobalte/corvu/TanStack, custom components for gaps |

---

## 19. Migration Path from Old System

| Old (Next.js) | New (TanStack Start + SolidJS) |
|---------------|-------------------------------|
| NextAuth.js v4 | Custom JWT with jose |
| Prisma ORM | Drizzle ORM |
| React 19 | SolidJS 1.9 |
| shadcn/ui (Radix) | Kobalte + corvu + custom |
| react-hook-form | @tanstack/solid-form |
| Zod | Valibot |
| next-themes | Custom signal + CSS vars |
| lucide-react | lucide-solid |
| recharts | solid-chartjs (chart.js) |
| sonner (toast) | @kobalte/core Toast |
| PostgreSQL (direct) | Supabase PostgreSQL |
| Vercel/Node.js | Cloudflare Workers |
| Hash polling (setInterval) | TanStack Query refetchInterval |
