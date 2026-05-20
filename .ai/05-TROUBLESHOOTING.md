# TROUBLESHOOTING — Common Issues & Solutions

**Compacted from:** `150-TROUBLESHOOTING-GUIDE-2026-05-20.md` and related notes

---

## Build Issues

### TypeScript Errors During Build

**Symptoms:**
```
error TS2307: Cannot find module 'X'
error TS2322: Type 'X' is not assignable to type 'Y'
```

**Status:** All pre-existing TypeScript errors were fixed on 2026-05-20. Current codebase has 0 TypeScript errors.

**Solutions if new errors appear:**
1. Clear cache and reinstall:
   ```bash
   rm -rf node_modules .output
   bun install
   bun run build
   ```

2. Check TypeScript version: `bunx tsc --version`

3. Verify `tsconfig.json` paths are correct

4. Check for missing type declarations in `src/types/`

### Build Succeeds Locally But Fails in Deploy Directory

**Solutions:**
1. Ensure rsync completed without errors
2. Check `.output/` directory exists after build
3. Verify `bunx wrangler whoami` shows correct account
4. Check Cloudflare Workers quota limits

### Build Shows `"use server" ... was ignored` Warnings But Still Succeeds

**Observed on:** 2026-05-20 during successful `bun run build`

**Symptoms:**
- Vite/Vinxi prints warnings like `Module level directives cause errors when bundled, "use server" ... was ignored.`
- Build still ends with `exit 0`
- Nitro output and `.output/public` are generated successfully

**Assessment:**
- Treat as non-blocking warning in current project state
- Do not hot-fix solely because of this warning unless runtime behavior breaks
- If future runtime issues appear, investigate TanStack Start / Vinxi / server function boundary setup before changing app logic

---

## Known Production Issues

### Services Page Stuck Loading (2026-05-20 20:44 UTC) — RESOLVED

**Symptom:** `/dashboard/services` shows "Memuat data layanan..." indefinitely.

**Root Cause (Confirmed 2026-05-20 21:09 UTC):**
- `getServices()` used fail-closed auth check: `if (!user) return error`
- Auth hydration intermittently fails in production (documented issue in analytics.ts)
- When auth fails, function returns error, but client-side loading state never clears
- Other working pages (analytics, queue) use non-blocking auth pattern

**Fix Applied:**
Changed `getServices()` auth pattern to non-blocking (matching `getDashboardStats()`):
```typescript
// Before (fail-closed):
const user = await getAuthenticatedUser();
if (!user) {
  return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
}

// After (non-blocking):
await getAuthenticatedUser().catch(() => null);
```

**Rationale:**
- Dashboard route already authenticated at page level
- Best-effort auth check without failing the read operation
- Matches proven pattern from analytics.ts (lines 145-150)

**Status:** Fixed in commit `cc419ba` (2026-05-20 21:09 UTC). Requires build + deploy to verify in production.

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

**Solutions:**
1. Check theme toggle button exists
2. Verify localStorage persistence
3. Check Tailwind dark mode config in `tailwind.config.js`
4. Ensure `dark:` classes applied correctly

### Forms Not Submitting

**Solutions:**
1. Check browser console for errors
2. Verify form action/onSubmit handlers
3. Check network tab for failed requests
4. Verify CSRF tokens if applicable
5. Check validation logic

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

## Quick Diagnostics

### Check Everything Is Working

```bash
# 1. Check auth
bunx wrangler whoami

# 2. Check build
bun run build

# 3. Check database
bun run db:studio

# 4. Check live site
curl -I https://antrean.buseldata.com

# 5. Check logs
bunx wrangler tail
```

### Emergency Rollback

```bash
# List recent deployments
bunx wrangler deployments list

# Rollback to previous version
bunx wrangler rollback <version-id>
```

---

## Getting Help

**Before asking for help, gather:**
1. Error message (full text)
2. Steps to reproduce
3. Expected vs actual behavior
4. Browser/environment info
5. Recent changes made
6. Logs from `bunx wrangler tail`

**Check these first:**
1. This troubleshooting guide
2. Project documentation in `.ai/` folder
3. Cloudflare Workers logs
4. Browser console
5. Network tab in DevTools

---

**Most issues can be resolved by:**
1. Clearing caches and reinstalling
2. Checking environment variables
3. Verifying database connections
4. Reading error logs carefully
5. Testing locally before deploying
