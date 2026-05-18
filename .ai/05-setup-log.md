# 05 - Project Setup Log

**Date:** 2026-05-18
**Status:** ✅ Complete

## Summary

Project foundation for `antrean-pst-tans` has been scaffolded manually as a SolidStart project targeting Cloudflare Pages.

## Framework Migration (2026-05-18)

Migrated from TanStack Start to SolidStart. TanStack Start v1.120.x is React-only and cannot work with SolidJS. SolidStart is the official SolidJS meta-framework with file-based routing, SSR, and Cloudflare deployment support.

### Changes Made

| Action | Details |
|--------|---------|
| Removed deps | `@tanstack/start`, `@tanstack/solid-router`, `@tanstack/solid-form`, `@tanstack/valibot-form-adapter` |
| Added deps | `@solidjs/start ^1.3.2`, `@solidjs/router ^0.16.1`, `@solidjs/meta ^0.29.0`, `vinxi ^0.5.3` |
| `app.config.ts` | Replaced TanStack Start config with SolidStart `defineConfig` (preset: cloudflare-pages) |
| `src/app.tsx` | Rewritten for SolidStart Router + FileRoutes + MetaProvider |
| `src/app.css` | Created with `@import 'tailwindcss'` |
| `src/entry-server.tsx` | Created — SolidStart server entry with HTML document shell |
| `src/entry-client.tsx` | Created — SolidStart client hydration entry |
| `src/routes/index.tsx` | Rewritten as SolidStart default-export route (login page placeholder) |
| `src/routes/dashboard.tsx` | Created — dashboard layout with sidebar placeholder |
| `src/routes/queue-display.tsx` | Created — public queue display placeholder |
| `src/routes/__root.tsx` | Deprecated (emptied) — no longer used by SolidStart |

### Build Result

- **Build command:** `npx vinxi build`
- **Result:** ✅ Success
- **Output:** Cloudflare Pages dist generated (SSR + client + server-fns routers)
- **Deploy:** `npx wrangler pages deploy dist`

## Files Created (Original Setup)

| File | Purpose |
|------|---------|
| `package.json` | Dependencies, scripts, project metadata |
| `tsconfig.json` | TypeScript strict mode, `@/` path alias to `src/` |
| `.env` | All environment variables (old DB, new DB, Cloudflare) |
| `eslint.config.js` | Flat ESLint config for TypeScript |
| `drizzle.config.ts` | Drizzle Kit config pointing to NEW database |
| `wrangler.toml` | Cloudflare Workers deployment (name: antrean-pst) |
| `app.config.ts` | SolidStart config with cloudflare-pages preset |
| `src/routes/index.tsx` | Login page placeholder |
| `src/routes/dashboard.tsx` | Dashboard placeholder |
| `src/routes/queue-display.tsx` | Queue display placeholder |
| `src/app.tsx` | App entry with SolidStart Router |
| `.gitignore` | Standard ignores |

## Dependencies Installed

- **Package manager used:** npm
- **Total packages:** 817 added (after migration)
- **Vulnerabilities:** 13 (10 moderate, 3 high) — non-blocking for development

## Key Decisions

1. **SolidStart** — chosen as the official SolidJS meta-framework (replaces TanStack Start which is React-only)
2. **vinxi** kept as dependency — required runtime for SolidStart
3. **cloudflare-pages preset** — configured in app.config.ts for deployment to antrean.buseldata.com
4. **File-based routing** — SolidStart convention, default exports in `src/routes/`
5. **npm used** — bun not available in this WSL environment

## Next Steps

- Create `src/db/schema/index.ts` for Drizzle schema (if not already done)
- Build out route structure per application requirements
- Implement auth flow using existing `src/lib/auth.ts` and `src/middleware/auth.ts`
- Run `npm audit fix` to address vulnerabilities
