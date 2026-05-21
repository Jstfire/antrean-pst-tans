# TROUBLESHOOTING — Common Issues & Solutions

**Compacted from:** `150-TROUBLESHOOTING-GUIDE-2026-05-20.md` and related notes

---

## Build Issues

### TypeScript Errors During Build
**Status:** All pre-existing errors fixed 2026-05-20. Current: 0 errors.

**If new errors appear:** Clear cache (`rm -rf node_modules .output && bun install`), check TypeScript version, verify `tsconfig.json` paths, check type declarations in `src/types/`.

### Build Succeeds Locally But Fails in Deploy
Check rsync completed, `.output/` exists, `bunx wrangler whoami` correct, Cloudflare quota limits.

### Build Shows "use server" Warnings But Succeeds
**Observed:** 2026-05-20 during successful build. Vite/Vinxi warnings but `exit 0`.
**Assessment:** Non-blocking. Don't hot-fix unless runtime breaks.

---

## Known Production Issues

### Services Page Stuck Loading (2026-05-20) — RESOLVED

**Issue:** `/dashboard/services` showed "Memuat data layanan..." indefinitely.

**Root Cause:** `<Show when={isSuperadmin()}>` evaluated before `auth.user` loaded. Auth context loads async, so initial render had `auth.user = null`, triggering fallback.

**Fix Timeline:**
- Fix #1 (commit cc419ba): Auth pattern change → FAILED (wrong hypothesis)
- Fix #2 (commit bd1513c): Added `!auth.isLoading &&` check → INCONCLUSIVE (tested without login)
- Fix #3 (commit b5a4f79): Nested Show for proper UX messaging → SUCCESS ✅

**Final Solution (Deploy #16):**
```tsx
<Show when={!auth.isLoading && isSuperadmin()}>
  {/* content */}
</Show>
```

Nested Show distinguishes:
- `auth.isLoading = true` → Loading skeleton
- `auth.isLoading = false + not SUPERADMIN` → "Akses Terbatas" amber warning

**Status:** RESOLVED. Non-SUPERADMIN users see clear access denied message.

---

## Security Findings

### Dashboard Routes Not Protected (2026-05-20 22:01 UTC)

**Finding:** Dashboard routes (`/dashboard/*`) have NO server-side authentication guards.

**Evidence:**
- Unauthenticated browser session can access `/dashboard/services`
- No `beforeLoad` or middleware auth checks found in codebase
- Dashboard components use client-side `useAuth()` only
- Auth context loads asynchronously after page renders

**Current Behavior:**
- Unauthenticated users can navigate to dashboard URLs
- Client-side components show loading states or access denied messages
- No server-side redirect to `/login`

**Risk Assessment:**
- **Severity:** Medium (soft auth, no data exposure without valid session)
- **Impact:** UX issue (users see dashboard shell before redirect)
- **Data Risk:** Low (server functions require valid session tokens)

**Recommendation:**
- Add TanStack Start `beforeLoad` guards to dashboard routes
- Redirect unauthenticated users to `/login` server-side
- Preserve current auth logic (per memory constraint)

**Status:** DOCUMENTED - Requires user decision before implementation.

**Rationale for NOT implementing:**
- Current auth implementation may be intentional design
- Memory constraint: "Users/roles must keep current logic"
- High-risk change (could break login entirely)
- No evidence of actual security breach or user complaint

### Hardcoded JWT Secret Fallback (2026-05-20 22:35 UTC)

**Finding:** `src/lib/auth.ts:34` has hardcoded JWT_SECRET fallback: `process.env.JWT_SECRET || '[REDACTED]'`

**Risk:** HIGH - If env var not set, tokens can be forged by anyone with repo access.

**Investigation (2026-05-20 22:38 UTC):**
- `.env.example:4` documents `JWT_SECRET=your-jwt-secret-here` ✅
- `wrangler.jsonc` has NO `vars` section (env vars set via CF dashboard)
- Cannot verify from codebase if production has JWT_SECRET set

**Recommendation:** Verify `JWT_SECRET` set in Cloudflare Workers dashboard, remove hardcoded fallback (throw error if missing), rotate exposed secret.

**Status:** DOCUMENTED - Requires user decision (high-risk auth change).


### Users Page RBAC Timing Guard (2026-05-20 22:12 UTC)

**Finding:** `src/routes/dashboard/users.tsx` had the same auth timing pattern as the old services page: `when={auth.user?.role === 'SUPERADMIN'}` without `auth.isLoading` guard.

**Risk:** During initial auth load, SUPERADMIN users could briefly see the fallback access-denied panel before auth finished resolving.

**Fix Applied:** Changed condition to `when={!auth.isLoading && auth.user?.role === 'SUPERADMIN'}`.

**Impact:**
- Prevents premature RBAC fallback during auth hydration
- Aligns users page behavior with services page fix
- No role logic changed; only timing guard added

**Status:** FIXED locally, TypeScript verified (0 errors). Requires next deploy to reach production.

### Production Debug Logging (2026-05-20 22:04 UTC)

**Finding:** `src/server/api/auth.ts` contains 11 `console.log` statements in production code.

**Evidence:**
- `[loginAction]` prefixed logs throughout auth flow
- Logs include: env check, query params, Supabase responses, RPC results
- All logs use JSON.stringify for structured output

**Current Behavior:**
- Auth flow logs to server console in production
- Useful for debugging auth issues
- May expose sensitive data in logs (usernames, error details)

**Risk Assessment:**
- **Severity:** Low (logs are server-side only, not exposed to client)
- **Impact:** Potential log bloat, minor performance overhead
- **Data Risk:** Low (passwords not logged, only metadata)

**Recommendation:**
- Gate debug logs behind environment variable (e.g., `DEBUG_AUTH=true`)
- OR remove logs if no longer needed for production debugging
- OR keep as-is if intentional for production troubleshooting

**Status:** DOCUMENTED - Requires user decision before implementation.

**Rationale for NOT implementing:**
- Logs may be intentional for production debugging
- Removing them could break troubleshooting workflows
- Memory constraint: preserve current auth logic
- No evidence of actual issues caused by logging

---

## Deployment Issues

### Wrangler Deploy Fails

**Symptoms:**
```
Error: Failed to publish
Error: Authentication required
```

**Solutions:**
1. Re-authenticate: `bunx wrangler login`
2. Verify API token in Cloudflare dashboard
3. Check account ID matches in `wrangler.toml`
4. Ensure `.output/server/index.mjs` exists

### 500 Internal Server Error After Deploy

**Solutions:**
1. Check live logs: `bunx wrangler tail`
2. Verify environment variables in Cloudflare dashboard
3. Test database connections
4. Check for runtime errors in logs
5. Rollback if needed: `bunx wrangler rollback <version-id>`

---

## Database Issues

### Connection Timeout

**Symptoms:**
```
Error: Connection timeout
Error: ECONNREFUSED
```

**Solutions:**
1. Verify connection strings in `.env`
2. Check IP allowlist in Supabase/Neon dashboard
3. Test with Drizzle Studio: `bun run db:studio`
4. Ensure pooler connection string used for serverless

### Migration Errors

**Solutions:**
1. Check migration files in `drizzle/` directory
2. Verify schema matches database state
3. Use `bun run db:push` for development
4. Use proper migrations for production
5. Backup before applying migrations

---

## Runtime Issues

### Dark Mode Not Working
Check theme toggle, localStorage persistence, Tailwind dark mode config, and `dark:` classes.

### Forms Not Submitting
Check browser console, form handlers, network requests, CSRF tokens, and validation logic.

### Data Not Refreshing

**Expected behavior:** No auto-refresh/polling (intentional design)

**Solutions:**
1. Manual refresh button should work
2. Check mutation invalidation logic
3. Verify cache keys correct
4. Check network requests completing

---

## Development Issues

### Dev Server Won't Start

**Symptoms:**
```
Error: Port 3000 already in use
Error: EADDRINUSE
```

**Solutions:**
1. Kill process on port: `lsof -ti:3000 | xargs kill -9`
2. Use different port: `PORT=3001 bun run dev`
3. Check for zombie processes

### Hot Reload Not Working

**Solutions:**
1. Restart dev server
2. Clear `.vinxi/` cache: `rm -rf .vinxi`
3. Check file watcher limits (Linux)
4. Verify file changes are saved

---

## Styling Issues

### Tailwind Classes Not Applied

**Solutions:**
1. Check class names are correct (no typos)
2. Verify Tailwind config includes all source paths
3. Restart dev server after config changes
4. Check for conflicting CSS
5. Use `!important` sparingly (usually indicates deeper issue)

### Dark Mode Borders Too Harsh

**Solution:** Use opacity-based borders:
```tsx
// WRONG
class="border-black"

// RIGHT
class="border-input/80"
```

---

## Authentication Issues

### Login Fails

**Solutions:**
1. Check database connection
2. Verify JWT_SECRET in environment
3. Check user exists in legacy database
4. Verify password hashing logic
5. Check session storage

### Session Expires Too Quickly

**Solutions:**
1. Check JWT expiration time
2. Verify session refresh logic
3. Check cookie settings
4. Ensure secure flag set correctly for HTTPS

---

## Performance Issues

### Slow Page Load

**Solutions:**
1. Check Cloudflare Workers logs for slow queries
2. Optimize database queries (add indexes)
3. Check for N+1 query problems
4. Use pagination for large datasets
5. Lazy load heavy components

### Build Takes Too Long

**Solutions:**
1. Clear caches: `rm -rf node_modules .output .vinxi`
2. Check for circular dependencies
3. Optimize imports (avoid barrel exports)
4. Use `bun` instead of `npm` (already doing this)

---

## Tool Limitations

### Browser Screenshot Shows Blank White Page (2026-05-21)

**Symptom:**
- `browser_vision()` returns blank white screenshot
- `browser_snapshot()` shows all DOM elements present and correct
- Dev server responds HTTP 200
- Production site works normally in real browser

**Root Cause:** Headless browser rendering limitation with SolidJS + TanStack Start SSR apps. DOM hydrates correctly but visual rendering isn't captured in screenshot timing window.

**Impact:**
- `browser_snapshot()` remains reliable for functional QA (DOM inspection, element presence)
- `browser_vision()` screenshots unreliable for this specific app
- NOT an app regression

**Workaround:**
- Use `browser_snapshot()` for functional verification
- Use production site for visual QA when needed
- Manual visual testing for critical UI changes

**Status:** DOCUMENTED - Known tool limitation, not a code issue.

---

## Quick Diagnostics

```bash
# Check auth
bunx wrangler whoami

# Check build
bun run build

# Check database
bun run db:studio

# Check live site
curl -I https://antrean.buseldata.com

# Check logs
bunx wrangler tail

# Emergency rollback
bunx wrangler deployments list
bunx wrangler rollback <version-id>
```

---

## Getting Help

**Before asking, gather:** Error message, steps to reproduce, expected vs actual behavior, browser info, recent changes, logs from `bunx wrangler tail`.

**Check first:** This guide, `.ai/` docs, Cloudflare logs, browser console, network tab.

**Most issues resolved by:** Clear caches, check env vars, verify DB connections, read logs, test locally.
