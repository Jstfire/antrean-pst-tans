-- Migration: Add DisplayVideo table for queue-display video playlist
-- Date: 2026-05-21
-- Database: Supabase NEW (antrean-pst-tans)
-- Apply via: Supabase Dashboard SQL Editor or Supabase CLI

-- Create DisplayVideo table
CREATE TABLE IF NOT EXISTS "DisplayVideo" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "videoUrl" TEXT NOT NULL,
  "videoType" TEXT NOT NULL CHECK ("videoType" IN ('youtube', 'google_drive')),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "displayOrder" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT NOW()
);

-- Create index on displayOrder for efficient sorting
CREATE INDEX IF NOT EXISTS "DisplayVideo_displayOrder_idx" ON "DisplayVideo"("displayOrder");

-- Add comment for documentation
COMMENT ON TABLE "DisplayVideo" IS 'Video playlist for queue-display page (YouTube and Google Drive links)';
COMMENT ON COLUMN "DisplayVideo"."videoType" IS 'Type of video: youtube or google_drive';
COMMENT ON COLUMN "DisplayVideo"."isActive" IS 'Whether video is currently active in playlist';
COMMENT ON COLUMN "DisplayVideo"."displayOrder" IS 'Order in which videos play (ascending)';
