# Changelog

All notable changes to Sistem Antrean PST will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Changed
- Documentation compacted from 160 files to 10 files in `.ai/` folder (zero context loss)
- All root docs (README, CONTRIBUTING, QUICK-REFERENCE) updated to reference new `.ai/` structure

## [1.0.0] - 2026-05-20

### Added
- Complete frontend visual overhaul (11 batches)
- Dark mode support with theme toggle
- Responsive design for mobile devices
- WCAG 2 compliant accessibility improvements
- Comprehensive UI component library
- Visual design system with consistent patterns

### Changed
- Typography hierarchy refined across all pages
- Shadow system updated to warm, natural shadows
- Border styling refined with opacity-based approach
- Dialog overlays warmed for better visual consistency
- Color palette adjusted for human-made feel
- Stat card values and shadows consistency sweep

### Fixed
- Accessibility: Added aria-label to WA Bot toggle switch
- Dark mode: Theme toggle now works correctly
- Responsive: Mobile layout verified and working

### Documentation
- 10 documentation files in `.ai/` folder (compacted from 160, zero context loss)
- Complete implementation logs for all 11 batches
- Live browser QA verification with screenshots
- Comprehensive project context and rules
- Development guide with coding standards
- Visual patterns design system reference
- Troubleshooting guide
- Deployment checklist and process

### Deployment
- 12 successful deployments to Cloudflare Workers
- 100% deployment success rate
- Latest version: `eae4f20a-64af-4ccd-951b-1c45cc77adee`
- Live at: https://antrean.buseldata.com

### Technical
- Built with TanStack Start + SolidJS
- Dual PostgreSQL databases (Supabase + Neon)
- Deployed on Cloudflare Workers
- Styled with Tailwind CSS + Flowbite patterns
- Package manager: Bun

---

## Version History

### Batch Breakdown

**Batch 1: Foundation Components**
- Shell layout refinement
- Typography system
- Button components
- Form components
- Card components

**Batch 2: Public Routes + Dashboard Landing**
- Login page polish
- Queue display page polish
- Dashboard landing page polish

**Batch 3: Queue Management**
- Queue management page complete overhaul

**Batch 4: All Queues**
- All queues page complete overhaul

**Batch 5: Analytics**
- Analytics page complete overhaul

**Batch 6: Services**
- Services page complete overhaul

**Batch 7: Users**
- Users management page complete overhaul

**Batch 8: Notifications**
- Notifications page complete overhaul

**Batch 9: WA Bot**
- WA Bot configuration page complete overhaul

**Batch 10: QR Code**
- QR Code page complete overhaul

**Batch 11: Consistency Sweep**
- Stat card values and shadows consistency fixes

**Post-Program Work**
- Responsive audit (0 issues found)
- Accessibility audit (1 fix deployed)
- Console audit (0 issues found)
- Localization audit (already Indonesian)
- Dependency security audit (findings documented)
- Live browser QA (light + dark mode verified)
- Documentation suite creation (155 files)

---

## Notes

- All changes follow chunked write protocol (max 350 lines per operation)
- All deployments verified with live browser testing
- Complete documentation available in `.ai/` folder
- See `148-MASTER-NAVIGATION-INDEX-2026-05-20.md` for full documentation index

---

**For detailed implementation logs, see `.ai/` folder documentation.**
