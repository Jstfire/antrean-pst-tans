-- Migration: Add ServiceRating table for visitor feedback
-- Date: 2026-05-21
-- Database: Supabase NEW (antrean-pst-tans)
-- Apply via: Supabase Dashboard SQL Editor or Supabase CLI

-- Create ServiceRating table
CREATE TABLE IF NOT EXISTS "ServiceRating" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "queueId" UUID NOT NULL REFERENCES "Queue"("id") ON DELETE CASCADE,
  "adminId" UUID NOT NULL REFERENCES "User"("id"),
  "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
  "feedback" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW()
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS "ServiceRating_queueId_idx" ON "ServiceRating"("queueId");
CREATE INDEX IF NOT EXISTS "ServiceRating_adminId_idx" ON "ServiceRating"("adminId");
CREATE INDEX IF NOT EXISTS "ServiceRating_createdAt_idx" ON "ServiceRating"("createdAt");

-- Add comments for documentation
COMMENT ON TABLE "ServiceRating" IS 'Visitor feedback and ratings for completed services';
COMMENT ON COLUMN "ServiceRating"."rating" IS 'Star rating from 1 (worst) to 5 (best)';
COMMENT ON COLUMN "ServiceRating"."feedback" IS 'Optional text feedback from visitor';
COMMENT ON COLUMN "ServiceRating"."queueId" IS 'Reference to the queue item that was rated';
COMMENT ON COLUMN "ServiceRating"."adminId" IS 'Reference to the staff member who provided service';
