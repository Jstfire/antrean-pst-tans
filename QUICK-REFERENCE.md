# Quick Reference Card

Perintah-perintah umum untuk development `antrean-pst-tans`.

---

## Development

```bash
# Install dependencies
bun install

# Start dev server (port 3000)
bun run dev

# Build for production
bun run build

# Type check
bunx tsc --noEmit

# Lint code
bun run lint
```

---

## Database

```bash
# Open Drizzle Studio
bun run db:studio

# Generate migrations
bun run db:generate

# Push schema changes
bun run db:push
```

---

## Deployment

```bash
# Full deployment (recommended)
rsync -a --delete \
  --exclude 'node_modules' \
  --exclude '.output' \
  --exclude '.wrangler' \
  /mnt/c/laragon/www/antrean-pst-tans/ \
  /root/antrean-build/ && \
cd /root/antrean-build && \
bun run build && \
bunx wrangler deploy .output/server/index.mjs --assets .output/public

# Quick deploy (if already synced)
cd /root/antrean-build && \
bun run build && \
bunx wrangler deploy .output/server/index.mjs --assets .output/public
```

---

## Cloudflare

```bash
# Check auth
bunx wrangler whoami

# View logs (live)
bunx wrangler tail

# Rollback to previous version
bunx wrangler rollback <version-id>
```

---

## Git

```bash
# Status
git status

# Stage changes
git add <file>

# Commit
git commit -m "feat: description"

# Push
git push

# View recent commits
git log --oneline -10
```

---

## Troubleshooting

```bash
# Check build
bun run build

# Check database connection
bun run db:studio

# Check live site
curl -I https://antrean.buseldata.com

# View Cloudflare logs
bunx wrangler tail

# Check port usage
lsof -ti:3000

# Kill process on port
lsof -ti:3000 | xargs kill -9
```

---

## Documentation

```bash
# View documentation
cat .ai/00-PROJECT-CONTEXT.md

# Quick start
cat .ai/07-DEVELOPMENT.md

# Troubleshooting
cat .ai/05-TROUBLESHOOTING.md

# Deployment
cat .ai/06-DEPLOYMENT.md
```

---

## Common Patterns

### Create new route

```typescript
// src/routes/dashboard/new-route.tsx
import { Title } from '@solidjs/meta';
import { APP_SHORT } from '~/lib/constants';

export default function NewRoute() {
  return (
    <div class="space-y-6">
      <Title>Halaman Baru - {APP_SHORT}</Title>
      <h1 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]">
        Page Title
      </h1>
      {/* Content */}
    </div>
  )
}
```

### Create new component

```typescript
// src/components/ui/new-component.tsx
import { Component } from "solid-js"

interface Props {
  // Props
}

export const NewComponent: Component<Props> = (props) => {
  return (
    <div class="rounded-lg border border-input/80 bg-card p-6">
      {/* Content */}
    </div>
  )
}
```

---

## Environment Variables

```bash
# Copy template
cp .env.example .env

# Edit with your credentials
nano .env
```

---

## Useful Links

- **Live Site**: https://antrean.buseldata.com
- **Documentation**: `.ai/` folder (10 files)
- **Project Context**: `.ai/00-PROJECT-CONTEXT.md`
- **Troubleshooting**: `.ai/05-TROUBLESHOOTING.md`
- **Deployment**: `.ai/06-DEPLOYMENT.md`

---

**For detailed guides, see `.ai/` folder documentation.**
