# New Requirements - Major Feature Expansion

**Date:** 2026-05-21  
**Status:** Planning phase  
**Estimated scope:** Major (multi-week project)

---

## 1. Complete Frontend Overhaul

**Goal:** Rebuild entire frontend to be WCAG 2 compliant with human-like UI/UX (not AI-generated looking).

**Requirements:**
- ✅ WCAG 2.0 AA compliance (minimum)
- ✅ Color contrast ratios: 4.5:1 for normal text, 3:1 for large text
- ✅ Proper typography hierarchy
- ✅ Human-designed UI patterns (avoid generic/AI-looking designs)
- ✅ Consistent design system across all pages

**Scope:**
- All dashboard pages
- Public pages (login, queue-display)
- Visitor forms

---

## 2. Mobile Responsiveness

**Goal:** Full mobile responsiveness across all pages.

**Requirements:**
- ✅ Responsive layouts for all pages
- ✅ Hamburger menu for mobile navigation
- ✅ Touch-friendly targets (minimum 44x44px)
- ✅ Proper viewport handling
- ✅ No horizontal scrolling

**QA Requirements:**
- Desktop dark mode
- Desktop light mode
- Mobile dark mode
- Mobile light mode

---

## 3. Video Section on Queue Display

**Goal:** Add auto-playing video section to `/queue-display` page.

**Requirements:**
- ✅ Support YouTube links
- ✅ Support Google Drive links
- ✅ Auto-play and loop through multiple videos
- ✅ Video playlist: video 1 → video 2 → video 3 → back to video 1
- ✅ Enable/disable individual videos

**Database Schema (NEW Supabase):**
```sql
CREATE TABLE display_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  video_type TEXT NOT NULL CHECK (video_type IN ('youtube', 'google_drive')),
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**SUPERADMIN Menu:**
- Add video (YouTube/Google Drive link)
- Auto-generate title from link metadata
- Enable/disable videos
- Reorder videos
- Delete videos

---

## 4. Add All Users as Admins

**Goal:** Automatically assign all users (except SUPERADMIN) to admin list.

**Implementation:**
- Modify queue display admin assignment logic
- Ensure all non-SUPERADMIN users appear in admin dropdown
- Maintain existing SUPERADMIN exclusion

---

## 5. Service Rating System

**Goal:** Allow visitors to rate service quality after completion.

**Requirements:**
- ✅ Star rating (1-5 stars)
- ✅ Optional feedback/suggestions text field
- ✅ Submit after service completion

**Database Schema (NEW Supabase):**
```sql
CREATE TABLE service_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id UUID NOT NULL REFERENCES queues(id),
  admin_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_service_ratings_admin ON service_ratings(admin_id);
CREATE INDEX idx_service_ratings_created ON service_ratings(created_at);
```

**UI Flow:**
- After service marked complete, show rating dialog
- Visitor submits rating + optional feedback
- Store in database linked to queue item and admin

---

## 6. Performance Dashboard

**Goal:** Monitor individual staff performance with export capabilities.

**Requirements:**
- ✅ View performance metrics per staff member
- ✅ Filter by date range (monthly, quarterly, yearly)
- ✅ Export reports in DOCX and PDF formats
- ✅ Display best staff per quarter
- ✅ Historical quarterly best staff view

**Metrics to Track:**
- Total services completed
- Average rating
- Total feedback count
- Service completion time (average)
- Customer satisfaction score

**Best Staff Quarterly Mechanism:**
```
Score Calculation:
- Average Rating (40%): (avg_rating / 5) * 40
- Total Services (30%): (services_completed / max_services_in_quarter) * 30
- Positive Feedback (20%): (positive_feedback_count / total_feedback) * 20
- Efficiency (10%): (avg_completion_time_benchmark / avg_completion_time) * 10

Total Score: Sum of all weighted components (0-100)
Best Staff: Highest total score per quarter
```

**Export Formats:**
- **DOCX:** Detailed report with tables, charts (text-based), staff rankings
- **PDF:** Same content as DOCX, formatted for printing

---

## Implementation Plan

### Phase 1: Database Schema & Backend (Week 1)
1. Create `display_videos` table
2. Create `service_ratings` table
3. Implement video CRUD API
4. Implement rating submission API
5. Implement performance metrics API

### Phase 2: WCAG Compliance & Mobile Responsive (Week 2-3)
1. Audit current UI for WCAG violations
2. Redesign color palette (proper contrast)
3. Implement responsive layouts
4. Add hamburger menu for mobile
5. Test all 4 views (desktop/mobile, dark/light)

### Phase 3: New Features (Week 4)
1. Video section on queue-display
2. SUPERADMIN video management
3. Service rating UI
4. Performance dashboard
5. Export functionality (DOCX/PDF)

### Phase 4: QA & Polish (Week 5)
1. Live screenshot QA (4 views)
2. Accessibility testing
3. Performance testing
4. User acceptance testing

---

## Notes

- This is a MAJOR scope expansion
- Estimated timeline: 4-5 weeks
- Requires careful planning and incremental deployment
- All changes must maintain backward compatibility
- Production stability is priority

---

**Status:** Requirements documented. Ready to begin Phase 1.
