# Sistem Antrean PST

Sistem manajemen antrean untuk Badan Pusat Statistik Kabupaten Buton Selatan.

## 🚀 Quick Start

```bash
# Install dependencies
bun install

# Setup environment variables
cp .env.example .env
# Edit .env dengan credentials Anda

# Run development server
bun run dev

# Build for production
bun run build

# Deploy to Cloudflare Workers
bun run deploy
```

## 📚 Documentation

Comprehensive documentation is available in the `.ai/` folder (10 files).

**Start here:**
- [Project Context](.ai/00-PROJECT-CONTEXT.md) - Project identity, rules, stack, commands
- [Current State](.ai/01-CURRENT-STATE.md) - Live deployment status and version
- [Development Guide](.ai/07-DEVELOPMENT.md) - Quick start and coding guidelines
- [Visual Patterns](.ai/04-VISUAL-PATTERNS.md) - Design system reference
- [Troubleshooting](.ai/05-TROUBLESHOOTING.md) - Common issues & solutions
- [Deployment](.ai/06-DEPLOYMENT.md) - Deployment process and checklist

## 🛠️ Tech Stack

- **Framework:** TanStack Start + SolidJS
- **Database:** Dual PostgreSQL (Supabase + Neon)
- **Deployment:** Cloudflare Workers
- **Build Tool:** Bun
- **Styling:** Tailwind CSS + Flowbite patterns

## 🌐 Live Deployment

**Production:** https://antrean.buseldata.com

**Latest Version:** `d53e2457-b1cd-426a-94ff-b8d5c42a8535` (Deploy #48)

## 📋 Project Structure

```
src/
├── routes/              # File-based routing
│   ├── index.tsx        # Public login page
│   ├── login.tsx        # Login (alternate route)
│   ├── queue-display.tsx # Public queue display
│   ├── service-rating.tsx # Public service rating
│   ├── visitor-form/    # Visitor form flow
│   └── dashboard/       # Protected dashboard routes
├── components/
│   └── ui/              # Reusable UI components
├── lib/                 # Utilities and helpers
└── server/              # Server-side code
```

## 🔒 Protected Areas

**DO NOT MODIFY** without coordination:
- Authentication logic (dual-database pattern)
- User/Role CRUD
- WA Bot configuration
- Backend APIs
- Database schema

See [Project Context](.ai/00-PROJECT-CONTEXT.md) for details.

## 🎨 Visual Design System

**Typography:**
- Page titles: `text-[1.75rem] font-semibold leading-tight tracking-[-0.01em]`
- Subtitles: `text-[0.8125rem] leading-relaxed`
- Card titles: `text-base font-medium`

**Shadows:**
- Cards: `shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]`
- Hover: `hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]`

**Borders:**
- Cards: `border-input/80`
- Dialogs: `border-input/90`

See [Visual Patterns](.ai/04-VISUAL-PATTERNS.md) for complete patterns.

## 🚨 Troubleshooting

Having issues? Check [Troubleshooting](.ai/05-TROUBLESHOOTING.md) for:
- Build failures
- Deployment issues
- Database connection problems
- Styling issues
- Authentication problems

## 📦 Deployment

Before deploying, review [Deployment](.ai/06-DEPLOYMENT.md):

1. ✅ All tests pass
2. ✅ Build succeeds locally
3. ✅ Environment variables set
4. ✅ Database migrations reviewed
5. ✅ Changes documented

## 🤝 Contributing

1. Read [Development Guide](.ai/07-DEVELOPMENT.md)
2. Follow established patterns in [Visual Patterns](.ai/04-VISUAL-PATTERNS.md)
3. Use surgical edits (no full file rewrites)
4. Test thoroughly before deploying
5. Document changes in `.ai/` folder

## 📊 Project Status

**Frontend Overhaul:** ✅ Complete (11 batches, 41 deployments)  
**Audits:** ✅ All passed  
**Live Verification:** ✅ Light + dark mode verified  
**Documentation:** ✅ 10 files

See [Current State](.ai/01-CURRENT-STATE.md) for details.

## 📞 Support

For questions or issues:
1. Check `.ai/` documentation first
2. Review [Troubleshooting](.ai/05-TROUBLESHOOTING.md)
3. Check Cloudflare Workers logs: `bunx wrangler tail`
4. Review recent changes: `git log --oneline -10`

---

**Built with ❤️ for BPS Kabupaten Buton Selatan**
