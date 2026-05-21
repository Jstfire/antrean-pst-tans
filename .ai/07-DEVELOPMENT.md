# DEVELOPMENT — Quick Start & Guidelines

**Compacted from:** `144-QUICK-START-GUIDE-2026-05-20.md`, CONTRIBUTING.md, and related notes

---

## Quick Start

### Prerequisites
- Bun (package manager and runtime)
- Node.js 18+ (for compatibility)
- Git
- Wrangler CLI (for Cloudflare Workers)

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd antrean-pst-tans

# Install dependencies
bun install

# Setup environment variables
cp .env.example .env
# Edit .env with your credentials

# Run development server
bun run dev
```

**Dev server:** http://localhost:3000

---

## Essential Commands

### Development
```bash
bun run dev              # Start dev server (port 3000)
bun run build            # Build for production
bunx tsc --noEmit        # Type check
bun run lint             # Run ESLint
```

### Database
```bash
bun run db:studio        # Open Drizzle Studio
bun run db:generate      # Generate migrations
bun run db:push          # Push schema changes
```

### Deployment
```bash
# Full deployment process
rsync -a --delete \
  --exclude 'node_modules' \
  --exclude '.output' \
  --exclude '.wrangler' \
  /mnt/c/laragon/www/antrean-pst-tans/ \
  /root/antrean-build/ && \
cd /root/antrean-build && \
bun run build && \
bunx wrangler deploy .output/server/index.mjs --assets .output/public
```

---

## Project Structure

```
src/
├── routes/              # File-based routing
│   ├── index.tsx        # Public login page
│   ├── login.tsx        # Login (alternate)
│   ├── queue-display.tsx # Public queue display
│   ├── service-rating.tsx # Public service rating
│   ├── visitor-form/    # Visitor form flow
│   └── dashboard/       # Protected routes
│       ├── index.tsx    # Dashboard landing
│       ├── queue.tsx    # Queue management
│       ├── all-queues.tsx
│       ├── analytics.tsx
│       ├── services.tsx
│       ├── users.tsx
│       ├── notifications.tsx
│       ├── wa-bot.tsx
│       ├── qrcode.tsx
│       ├── videos.tsx
│       ├── staff-performance.tsx
│       └── ui-showcase.tsx
├── components/
│   ├── ui/              # Reusable components
│   ├── layout/          # Sidebar, topbar, layout
│   └── queue/           # Queue-specific components
├── lib/                 # Utilities
│   ├── constants.ts     # Centralized branding constants
│   ├── auth-context.tsx
│   ├── utils.ts
│   └── jakarta-date.ts
└── server/              # Server-side code
    └── api/             # API handlers
```

---

## Coding Standards

### File Operations (CRITICAL)

**CHUNKED WRITE PROTOCOL - MANDATORY:**
- ✅ Maximum 350 lines per operation
- ✅ Recommended 300 lines or less
- ✅ Use surgical edits for existing files
- ❌ NEVER rewrite entire files
- ❌ NEVER write >350 lines in one operation

### TypeScript
- Use TypeScript for all new code
- Avoid `any` types
- Export reusable types
- Use type inference where appropriate

### Component Structure
```typescript
import { Component } from "solid-js"

interface Props {
  // Props definition
}

export const MyComponent: Component<Props> = (props) => {
  return (
    // JSX
  )
}
```

### Naming Conventions
- Files: `kebab-case.tsx`
- Components: `PascalCase`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Types/Interfaces: `PascalCase`

---

## Git Workflow

### Branch Strategy
```bash
# Feature branch
git checkout -b feature/your-feature-name

# Fix branch
git checkout -b fix/bug-description
```

### Commit Messages
Format: `<type>: <description>`

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

**Examples:**
```
feat: add queue filtering by service
fix: resolve dark mode toggle issue
docs: update deployment checklist
```

---

## Testing Checklist

### Before Committing
- [ ] Type check passes (`bunx tsc --noEmit`)
- [ ] Linter passes (`bun run lint`)
- [ ] Build succeeds (`bun run build`)
- [ ] Feature works as expected
- [ ] No console errors
- [ ] Responsive on mobile
- [ ] Dark mode works
- [ ] Forms validate properly

---

## Protected Areas (DO NOT MODIFY)

These areas are protected and should not be modified without coordination:

1. **Authentication logic** - Dual-database pattern
2. **User/Role CRUD** - Existing logic
3. **WA Bot configuration** - Config menu and logic
4. **Backend APIs** - No breaking changes
5. **Database schema** - Coordinate changes

---

## Visual Design Guidelines

### Typography
```tsx
// Page titles
className="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]"

// Subtitles
className="text-[0.8125rem] leading-relaxed text-muted-foreground"

// Card titles
className="text-base font-medium"
```

### Shadows
```tsx
// Cards
className="shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]"

// Hover
className="hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]"
```

### Borders
```tsx
// Cards
className="border border-input/80"

// Dialogs
className="border border-input/90"
```

See `04-VISUAL-PATTERNS.md` for complete design system.

---

## Common Patterns

### Create New Route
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

### Create New Component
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

## Troubleshooting

**Common issues:**
- Build fails: Clear cache (`rm -rf node_modules .output && bun install`)
- Dev server won't start: Kill port 3000 (`lsof -ti:3000 | xargs kill -9`)
- TypeScript errors: Check `tsconfig.json` paths
- Database connection: Verify `.env` connection strings

See `05-TROUBLESHOOTING.md` for detailed solutions.

---

## Documentation

**All changes must be documented in `.ai/` folder.**

When making changes:
1. Document what changed
2. Document why it changed
3. Document any issues encountered
4. Update relevant `.ai/` files

---

## Getting Help

**Resources:**
1. `.ai/` folder documentation (10 files)
2. `README.md` at project root
3. `CONTRIBUTING.md` for detailed guidelines
4. `QUICK-REFERENCE.md` for common commands

**Before asking for help:**
1. Check troubleshooting guide
2. Read error messages carefully
3. Check browser console
4. Check Cloudflare Workers logs
5. Verify environment variables

---

**Follow these guidelines for consistent, maintainable code.**
