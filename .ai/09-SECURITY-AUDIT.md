# SECURITY / SEO / PWA AUDIT

**Last updated:** 2026-05-23 01:35 UTC

---

## Security Headers

`public/_headers` exists and contains:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self)`
- `X-Permitted-Cross-Domain-Policies: none`
- `X-DNS-Prefetch-Control: off`
- `Cross-Origin-Opener-Policy: same-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`

## SEO / PWA Assets

| Asset | Status |
|-------|--------|
| `public/robots.txt` | ✅ Present |
| `public/sitemap.xml` | ✅ Present |
| `public/manifest.webmanifest` | ✅ Present |
| `public/favicon.ico` | ✅ Present |
| `public/icon_pst.png` | ✅ Present |
| `apple-touch-icon` link | ✅ Present in `entry-server.tsx` |
| `theme-color` meta | ✅ Present in `entry-server.tsx` |

## Public SEO Meta

- `/`, `/login`, `/queue-display`, `/service-rating` have titles/descriptions.
- `/`, `/queue-display`, `/service-rating` include Open Graph/Twitter metadata.

## Source Security/WCAG Scan

- 0 `console.log/warn/error/debug` calls found in `src`.
- 0 obvious text-size violations (`text-[10px]`, `text-[11px]`).
- 0 obvious low-contrast gray token violations (`text-gray-400`, `text-gray-500`).
- 0 obvious buttons without `type=`.
- 0 empty `aria-label`.

## Known Follow-ups

- `/track/:code` could receive route-specific SEO meta if public sharing becomes important.
- Automated contrast measurement can be added later; current verification is source + visual QA based.
