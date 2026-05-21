# Major Feature Expansion Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Implement complete frontend overhaul (WCAG 2 compliant), mobile responsiveness, video management, service rating system, and performance dashboard with export capabilities.

**Architecture:** Multi-phase approach starting with database schema, then backend APIs, then frontend overhaul with mobile responsiveness, then new features, and finally comprehensive QA.

**Tech Stack:** 
- Frontend: SolidJS + TanStack Start + Tailwind CSS
- Backend: Cloudflare Workers + Drizzle ORM
- Database: Supabase (NEW database)
- Export: docx + pdfkit libraries
- Video: YouTube + Google Drive embed APIs

**Estimated Timeline:** 4-5 weeks

---

## PHASE 1: DATABASE SCHEMA & MIGRATIONS (Week 1, Days 1-2)

### Task 1: Create display_videos table schema

**Objective:** Add Drizzle schema for video playlist management

**Files:**
- Modify: `src/db/schema.ts` (add after waBotConfigs table)

**Step 1: Add display_videos table to schema**

```typescript
// Display videos for queue-display page
export const displayVideos = pgTable(
  "DisplayVideo",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    videoUrl: text("videoUrl").notNull(),
    videoType: text("videoType").notNull(), // 'youtube' or 'google_drive'
    isActive: boolean("isActive").notNull().default(true),
    displayOrder: integer("displayOrder").notNull(),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    displayOrderIdx: index("DisplayVideo_displayOrder_idx").on(table.displayOrder),
  })
);
```

**Step 2: Verify TypeScript compiles**

Run: `cd /mnt/c/laragon/www/antrean-pst-tans && bunx tsc --noEmit`
Expected: 0 errors

**Step 3: Commit**

```bash
git add src/db/schema.ts
git commit -m "feat(db): add DisplayVideo table schema for video playlist"
```

---

### Task 2: Create service_ratings table schema

**Objective:** Add Drizzle schema for service quality ratings

**Files:**
- Modify: `src/db/schema.ts` (add after displayVideos table)

**Step 1: Add service_ratings table to schema**

```typescript
// Service ratings from visitors
export const serviceRatings = pgTable(
  "ServiceRating",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    queueId: uuid("queueId")
      .notNull()
      .references(() => queues.id, { onDelete: 'cascade' }),
    adminId: uuid("adminId")
      .notNull()
      .references(() => users.id),
    rating: integer("rating").notNull(), // 1-5 stars
    feedback: text("feedback"),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    queueIdIdx: index("ServiceRating_queueId_idx").on(table.queueId),
    adminIdIdx: index("ServiceRating_adminId_idx").on(table.adminId),
    createdAtIdx: index("ServiceRating_createdAt_idx").on(table.createdAt),
  })
);
```

**Step 2: Verify TypeScript compiles**

Run: `cd /mnt/c/laragon/www/antrean-pst-tans && bunx tsc --noEmit`
Expected: 0 errors

**Step 3: Commit**

```bash
git add src/db/schema.ts
git commit -m "feat(db): add ServiceRating table schema for visitor feedback"
```

---

### Task 3: Generate and apply database migrations

**Objective:** Create SQL migrations for new tables

**Files:**
- Create: `migrations/YYYY-MM-DD-add-display-videos.sql`
- Create: `migrations/YYYY-MM-DD-add-service-ratings.sql`

**Step 1: Generate migration SQL for DisplayVideo**

```sql
-- migrations/2026-05-21-add-display-videos.sql
CREATE TABLE "DisplayVideo" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "videoUrl" TEXT NOT NULL,
  "videoType" TEXT NOT NULL CHECK ("videoType" IN ('youtube', 'google_drive')),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "displayOrder" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT NOW()
);

CREATE INDEX "DisplayVideo_displayOrder_idx" ON "DisplayVideo"("displayOrder");
```

**Step 2: Generate migration SQL for ServiceRating**

```sql
-- migrations/2026-05-21-add-service-ratings.sql
CREATE TABLE "ServiceRating" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "queueId" UUID NOT NULL REFERENCES "Queue"("id") ON DELETE CASCADE,
  "adminId" UUID NOT NULL REFERENCES "User"("id"),
  "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
  "feedback" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW()
);

CREATE INDEX "ServiceRating_queueId_idx" ON "ServiceRating"("queueId");
CREATE INDEX "ServiceRating_adminId_idx" ON "ServiceRating"("adminId");
CREATE INDEX "ServiceRating_createdAt_idx" ON "ServiceRating"("createdAt");
```

**Step 3: Apply migrations to Supabase NEW database**

Run migrations via Supabase dashboard SQL editor or CLI.

**Step 4: Verify tables created**

Query: `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('DisplayVideo', 'ServiceRating');`
Expected: 2 rows returned

**Step 5: Commit migration files**

```bash
git add migrations/
git commit -m "feat(db): add migrations for DisplayVideo and ServiceRating tables"
```

---

## PHASE 2: BACKEND APIs (Week 1, Days 3-5)

### Task 4: Create video CRUD API - List videos

**Objective:** API endpoint to fetch active videos for queue-display

**Files:**
- Create: `src/server/api/display-videos.ts`

**Step 1: Create getDisplayVideos server function**

```typescript
import { createServerFn$ } from '@solidjs/start/server';
import { getDb } from '~/db';
import { displayVideos } from '~/db/schema';
import { eq, asc } from 'drizzle-orm';

export const getDisplayVideos = createServerFn$('GET', async () => {
  const db = getDb();
  
  const videos = await db
    .select()
    .from(displayVideos)
    .where(eq(displayVideos.isActive, true))
    .orderBy(asc(displayVideos.displayOrder));
  
  return { success: true, data: videos };
});
```

**Step 2: Verify TypeScript compiles**

Run: `bunx tsc --noEmit`
Expected: 0 errors

**Step 3: Commit**

```bash
git add src/server/api/display-videos.ts
git commit -m "feat(api): add getDisplayVideos endpoint for queue-display"
```

---

