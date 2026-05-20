# Contributing to Sistem Antrean PST

Terima kasih atas minat Anda untuk berkontribusi pada Sistem Antrean PST! Dokumen ini memberikan panduan untuk berkontribusi pada project ini.

## 📋 Sebelum Memulai

1. Baca [README.md](README.md) untuk memahami project
2. Baca [Development Guide](.ai/07-DEVELOPMENT.md)
3. Review [Project Context](.ai/00-PROJECT-CONTEXT.md)
4. Pahami [Visual Patterns](.ai/04-VISUAL-PATTERNS.md)

## 🚫 Protected Areas (DO NOT MODIFY)

Area berikut **TIDAK BOLEH** dimodifikasi tanpa koordinasi:

- **Authentication logic** - Dual-database pattern yang kompleks
- **User/Role CRUD** - Logic existing harus dipertahankan
- **WA Bot configuration** - Fitur intentional dengan config menu
- **Backend APIs** - Endpoint yang sudah established
- **Database schema** - Perubahan harus dikoordinasikan

Lihat [Project Context](.ai/00-PROJECT-CONTEXT.md) untuk detail lengkap.

## 🛠️ Development Setup

### Prerequisites

- **Bun** (package manager dan runtime)
- **Node.js** 18+ (untuk compatibility)
- **Git** untuk version control
- **Wrangler CLI** untuk Cloudflare Workers deployment

### Installation

```bash
# Clone repository
git clone <repository-url>
cd antrean-pst-tans

# Install dependencies
bun install

# Setup environment variables
cp .env.example .env
# Edit .env dengan credentials Anda

# Run development server
bun run dev
```

## 📝 Coding Standards

### File Operations (CRITICAL)

**CHUNKED WRITE PROTOCOL - MANDATORY:**

- ✅ **Maximum 350 lines** per file operation
- ✅ **Recommended 300 lines** or less
- ✅ Use **surgical edits** for existing files
- ❌ **NEVER** rewrite entire files
- ❌ **NEVER** write >350 lines in one operation

**Examples:**

```bash
# CORRECT: Surgical edit
patch(path="file.tsx", old_string="...", new_string="...")

# WRONG: Full file rewrite
write_file(path="file.tsx", content="<entire 500-line file>")
```

### TypeScript

- Use TypeScript untuk semua code baru
- Avoid `any` types - gunakan proper typing
- Export types yang reusable
- Gunakan type inference where appropriate

### Component Structure

```typescript
// Preferred structure
import { Component } from "solid-js"

interface Props {
  // Props definition
}

export const MyComponent: Component<Props> = (props) => {
  // Component logic
  return (
    // JSX
  )
}
```

### Styling

**Follow established patterns:**

```typescript
// Typography
<h1 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]">
  Page Title
</h1>

// Cards
<div class="rounded-lg border border-input/80 bg-card p-6 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
  Card content
</div>

// Buttons
<button class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
  Button Text
</button>
```

Lihat [Visual Patterns](.ai/04-VISUAL-PATTERNS.md) untuk pattern lengkap.

### Naming Conventions

- **Files**: `kebab-case.tsx`
- **Components**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase`

## 🔄 Git Workflow

### Branch Strategy

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Create fix branch
git checkout -b fix/bug-description
```

### Commit Messages

Format: `<type>: <description>`

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```
feat: add queue filtering by service
fix: resolve dark mode toggle issue
docs: update deployment checklist
style: format dashboard components
```

### Commit Best Practices

- Commit messages dalam Bahasa Indonesia atau English
- Satu commit = satu logical change
- Commit frequently dengan meaningful messages
- Avoid committing secrets atau credentials

## 🧪 Testing

### Before Committing

```bash
# Run type check
bunx tsc --noEmit

# Run linter
bun run lint

# Build locally
bun run build

# Test in development
bun run dev
```

### Manual Testing Checklist

- [ ] Feature works as expected
- [ ] No console errors
- [ ] Responsive on mobile
- [ ] Dark mode works correctly
- [ ] Forms validate properly
- [ ] Data persists correctly

## 📦 Deployment

### Pre-Deployment

Review [Deployment](.ai/06-DEPLOYMENT.md):

- [ ] All tests pass
- [ ] Build succeeds locally
- [ ] Environment variables set
- [ ] Database migrations reviewed
- [ ] Changes documented in `.ai/`

### Deployment Process

```bash
# Sync to build directory
rsync -a --delete \
  --exclude 'node_modules' \
  --exclude '.output' \
  --exclude '.wrangler' \
  /mnt/c/laragon/www/antrean-pst-tans/ \
  /root/antrean-build/

# Build
cd /root/antrean-build
bun run build

# Deploy
bunx wrangler deploy .output/server/index.mjs --assets .output/public
```

### Post-Deployment

- [ ] Verify site loads
- [ ] Test critical paths
- [ ] Check Cloudflare logs
- [ ] Monitor for errors

## 📚 Documentation

### Documenting Changes

**MANDATORY:** Semua perubahan harus didokumentasikan di folder `.ai/`

```bash
# Create documentation file
.ai/<number>-<description>-<date>.md
```

**Format:**
```markdown
# <Title> — <Date>

## Purpose
Brief description of what this documents

## Changes Made
- Change 1
- Change 2

## Impact
What this affects

## Status
Current status
```

### Documentation Standards

- Gunakan Bahasa Indonesia untuk user-facing docs
- Gunakan English untuk technical docs (optional)
- Include code examples where relevant
- Link to related documentation
- Update master index when adding new docs

## 🐛 Bug Reports

### Before Reporting

1. Check [Troubleshooting](.ai/05-TROUBLESHOOTING.md)
2. Search existing issues
3. Verify bug exists in latest deployment

### Bug Report Format

```markdown
**Description:**
Clear description of the bug

**Steps to Reproduce:**
1. Step 1
2. Step 2
3. Step 3

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Environment:**
- Browser: Chrome 120
- OS: Windows 11
- Deployment: <version-id>

**Screenshots:**
If applicable
```

## ✨ Feature Requests

### Feature Request Format

```markdown
**Feature Description:**
Clear description of the feature

**Use Case:**
Why this feature is needed

**Proposed Solution:**
How you think it should work

**Alternatives Considered:**
Other approaches you've thought about
```

## 🔍 Code Review

### Review Checklist

- [ ] Code follows established patterns
- [ ] No hardcoded values (use constants)
- [ ] Proper error handling
- [ ] No console.log statements
- [ ] TypeScript types are correct
- [ ] Responsive design maintained
- [ ] Dark mode works
- [ ] Accessibility maintained
- [ ] Documentation updated

### Review Comments

- Be constructive and respectful
- Explain the "why" behind suggestions
- Provide code examples when helpful
- Approve when ready

## 🎯 Best Practices

### Performance

- Avoid unnecessary re-renders
- Use `createMemo` for expensive computations
- Lazy load components when appropriate
- Optimize images and assets

### Security

- Never commit secrets
- Validate all user input
- Use parameterized queries
- Sanitize data before display
- Follow OWASP guidelines

### Accessibility

- Use semantic HTML
- Include ARIA labels where needed
- Ensure keyboard navigation works
- Maintain color contrast ratios
- Test with screen readers

## 📞 Getting Help

**Resources:**

1. [Troubleshooting](.ai/05-TROUBLESHOOTING.md)
2. [Development Guide](.ai/07-DEVELOPMENT.md)
3. [Project Context](.ai/00-PROJECT-CONTEXT.md)
4. Project documentation in `.ai/` folder

**Debugging:**

```bash
# Check Cloudflare logs
bunx wrangler tail

# Check database
bun run db:studio

# View recent changes
git log --oneline -10
```

## 🙏 Thank You

Terima kasih telah berkontribusi pada Sistem Antrean PST! Setiap kontribusi, besar atau kecil, sangat dihargai.

---

**Questions?** Review dokumentasi di folder `.ai/` (10 files) atau check [Project Context](.ai/00-PROJECT-CONTEXT.md).
