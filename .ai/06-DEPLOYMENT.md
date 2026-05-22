# DEPLOYMENT — Process & Checklist

**Compacted from:** `151-DEPLOYMENT-CHECKLIST-2026-05-20.md` and deployment logs

---

## Pre-Deployment Checklist

### Code Quality
- [ ] TypeScript errors resolved (`bunx tsc --noEmit`)
- [ ] ESLint passes (`bun run lint`)
- [ ] No console.log statements in production code
- [ ] No commented-out code blocks
- [ ] No TODO comments for critical functionality

### Testing
- [ ] Local build succeeds (`bun run build`)
- [ ] Local dev server runs without errors
- [ ] All modified routes tested locally
- [ ] Forms submit correctly
- [ ] Authentication works
- [ ] Database queries return expected data

### Database
- [ ] Migrations generated if schema changed
- [ ] Migrations reviewed for correctness
- [ ] Migrations tested locally
- [ ] Backup created if making schema changes
- [ ] Connection strings verified

### Environment
- [ ] `.env` has all required variables
- [ ] No secrets committed to git
- [ ] Cloudflare Workers environment variables set
- [ ] Database connection strings correct for production

### Git
- [ ] All changes committed
- [ ] Commit messages descriptive
- [ ] Branch up to date with main
- [ ] No merge conflicts

### Documentation
- [ ] Changes documented in `.ai/` folder
- [ ] Breaking changes noted
- [ ] New features documented

---

## Deployment Process

### Step 1: Final Local Verification

```bash
# Clean build
rm -rf .output node_modules
bun install
bun run build
```

**Expected:** Build completes with exit code 0

### Step 2: Sync to Build Directory

```bash
rsync -a --delete \
  --exclude 'node_modules' \
  --exclude '.output' \
  --exclude '.wrangler' \
  /mnt/c/laragon/www/antrean-pst-tans/ \
  /root/antrean-build/
```

**Expected:** Files synced without errors

### Step 3: Build in Deploy Directory

```bash
cd /root/antrean-build
bun run build
```

**Expected:** Build completes successfully

### Step 4: Deploy to Cloudflare Workers

```bash
bunx wrangler deploy .output/server/index.mjs --assets .output/public
```

**Expected:**
- Deployment succeeds
- New version ID returned
- Assets uploaded successfully

### Step 5: Verify Deployment

```bash
# Check deployment list
bunx wrangler deployments list

# Test live site
curl -I https://antrean.buseldata.com

# Check logs
bunx wrangler tail
```

---

## Post-Deployment Checklist

### Immediate Verification
- [ ] Site loads without errors
- [ ] Login works
- [ ] Dashboard accessible
- [ ] Critical paths functional
- [ ] No console errors in browser
- [ ] Database connections working

### Smoke Tests
- [ ] Public routes load (login, queue-display)
- [ ] Dashboard routes load (all 9 routes)
- [ ] Forms submit successfully
- [ ] Data displays correctly
- [ ] Theme toggle works
- [ ] Responsive layout intact

### Monitoring
- [ ] Check Cloudflare Workers logs for errors
- [ ] Monitor error rate in dashboard
- [ ] Check database query performance
- [ ] Verify no spike in 500 errors

### Documentation
- [ ] Update deployment version in notes
- [ ] Document any issues encountered
- [ ] Note rollback plan if needed

---

## Rollback Procedure

### When to Rollback
- Critical functionality broken
- Data corruption detected
- Security vulnerability introduced
- Performance degradation severe
- User-facing errors widespread

### How to Rollback

```bash
# List recent deployments
bunx wrangler deployments list

# Rollback to previous version
bunx wrangler rollback <previous-version-id>

# Verify rollback
curl -I https://antrean.buseldata.com
bunx wrangler tail
```

### After Rollback
1. Document what went wrong
2. Fix issue locally
3. Test thoroughly
4. Re-deploy when ready

---

## Deployment History

**Total deployments:** 86  
**Success rate:** 100%  
**Rollbacks:** 0

**Latest deployment:**
- Version: `a96507d3-8866-4bbe-83b4-24aa3ea9b56e` (Deploy #88)
- Date: 2026-05-22
- Status: ✅ Live and verified
- Notes: Public visitor/feedback surface polish live. Updated `/service-rating`, `/visitor-form/track`, and `/visitor-form/[uuid]` with PST ambient gradients, glass cards, warm orange states, and clearer visitor feedback/selection surfaces. Smoke-tested `/service-rating`, `/visitor-form/track`, and `/queue-display` with HTTP 200; live screenshot QA confirmed the rating page is modern glassmorphic and selected rating state is clear.

**See `08-FILES-CHANGED.md` for full deployment log (#1-46).**

---

## Common Deployment Issues

### Build Fails in Deploy Directory

**Cause:** Missing dependencies or environment differences

**Solution:**
```bash
cd /root/antrean-build
rm -rf node_modules .output
bun install
bun run build
```

### Wrangler Authentication Fails

**Cause:** Token expired or invalid

**Solution:**
```bash
bunx wrangler logout
bunx wrangler login
```

### Assets Not Uploading

**Cause:** `.output/public` directory missing or empty

**Solution:**
- Verify build completed successfully
- Check `.output/public` exists
- Re-run build if needed

### Environment Variables Not Set

**Cause:** Variables not configured in Cloudflare dashboard

**Solution:**
1. Go to Cloudflare Workers dashboard
2. Select worker
3. Settings → Variables
4. Add required environment variables
5. Re-deploy

---

## Latest Deployment Notes

- Deploy #89 (`770e10c9-3c8d-4ce2-8fb5-7f40d8c3ef59`): restored always-visible `Video Informasi` section on `/queue-display`, applied `DisplayVideo` migration to NEW DB, seeded YouTube video `L86LTnOeXQE`, and broadened `/dashboard/videos` management access to authenticated dashboard admins (`SUPERADMIN`/`ADMIN`).
- Verification: `bunx tsc --noEmit`, `bun run lint`, `bun run build`; live browser vision confirmed YouTube media section appears above queue panels.

---

## Best Practices

1. **Always test locally first** - Never deploy untested code
2. **Deploy during low-traffic periods** - Minimize user impact
3. **Monitor after deployment** - Watch logs for 10-15 minutes
4. **Keep rollback plan ready** - Know previous version ID
5. **Document everything** - Record what changed and why
6. **Use version control** - Commit before deploying
7. **Verify environment variables** - Double-check production config
8. **Test critical paths** - Don't assume everything works
9. **Communicate with team** - Let others know about deployment
10. **Have backup ready** - Database backups before schema changes

---

## Emergency Contacts

**If deployment fails catastrophically:**
1. Rollback immediately
2. Check Cloudflare status page
3. Review error logs
4. Document issue
5. Fix and re-test before re-deploying

**Cloudflare Workers Status:** https://www.cloudflarestatus.com/

---

**Follow this process for every deployment to ensure safe, reliable releases.**

### Verification update
- Deployment finished successfully. Cloudflare Workers version: `a89ca30a-b444-4f98-a404-bfc6c45dfa35`.
- Live DOM verification on `https://antrean.buseldata.com/queue-display`: grid class is `xl:grid-cols-[3fr_2fr]`; measured columns approximately 731px video and 487px queue/status, i.e. 60:40.
- Live screenshot/vision QA confirmed video left is wider, queue/status column remains readable, height remains clamped like previous version, and video is not forced into a strict 16:9 container.

## 2026-05-22 — Queue Display TV Height Enlargement

- User feedback: TV 32 inch still had unused empty space below; both video and queue-number panels needed to be larger/taller.
- Patched `src/routes/queue-display.tsx`: grid alignment changed from `items-start` to `items-stretch` so right queue column stretches with the media area.
- Increased video/media card height from `h-[clamp(28rem,68vh,34rem)]` to `h-[clamp(34rem,76vh,46rem)]`.
- Preserved 60:40 width ratio via `xl:grid-cols-[3fr_2fr]`.
- Preserved relaxed media aspect ratio; video is still not forced to 16:9.
- Preserved YouTube nocookie/no-sandbox compatibility fix.
- `bun run lint` and `bun run build` passed.
- Deployed Cloudflare Workers version `581c9749-d028-4572-a115-a40a20add15c`.
- Live DOM verification: video column ~731px wide x 544px high; queue/status column ~487px wide x 589px high on current browser viewport, maintaining 60:40 width.
- Live screenshot/vision QA confirmed video and queue/status panels are bigger/taller and bottom empty space is reduced while playback remains normal.

## 2026-05-22 — Queue Display TV Height Enlargement v2

- User feedback: 32-inch 16:9 TV still had bottom space; enlarge video and queue panels again.
- Patched media height from `h-[clamp(34rem,76vh,46rem)]` to `h-[clamp(40rem,82vh,58rem)]`; kept `items-stretch` and 60:40 `xl:grid-cols-[3fr_2fr]`.
- `bun run lint` + `bun run build` passed. Deployed `246dbb87-7dc7-4f5c-9c5c-22fe636a803d`.
- Live DOM: video and right column both 640px tall, widths ~731px/487px. Vision QA confirmed both sides much taller and video remains normal/non-16:9-forced.

## 2026-05-22 Queue Display: Video Header Non-Overlay
- Request: teks/card header `Video Informasi` dan judul video tidak boleh overlay di atas area video.
- Change: `Card` video menjadi `flex flex-col`; `CardHeader` dipindah dari `absolute overlay` ke header normal `shrink-0`; `CardContent` menjadi `min-h-0 flex-1`.
- Fallback padding `pt-16` dihapus karena header bukan overlay lagi.
- Build/lint success. Deploy Cloudflare Workers version `61dc14df-8dbf-4edc-b8cb-a5b5b9f1775e`.
- Live QA: header berada di atas iframe, terpisah jelas, tidak menimpa video.

## 2026-05-22 — Dashboard UI Theme Consistency + DataTable Services
- Scope: `/dashboard`, `/dashboard/users`, `/dashboard/queue`, `/dashboard/all-queues`, shared DataTable, and `/dashboard/services`.
- Updated shared `DataTable` surface to warm PST glass table shell/header/hover styling.
- Replaced Kelola Layanan manual table with shared `DataTable` so it matches other tables.
- Polished admin role cards/list rows and dashboard info divs to the same glassmorphism theme.
- Polished queue and all-queues table shells/headers/row hover to match the shared theme.
- Verified: `bun run lint`, `bunx tsc --noEmit`, and `bun run build` passed.
- Deployed Cloudflare Workers version `9a28de18-9ce0-4b12-844b-242228784bcd`.

