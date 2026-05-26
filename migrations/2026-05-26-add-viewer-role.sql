-- Add VIEWER role for analytics access without master-data privileges.
DO $$
BEGIN
  ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'VIEWER';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

INSERT INTO "AppRole" ("code", "name", "description", "updatedAt")
VALUES (
  'VIEWER',
  'Viewer',
  'Akses semua menu operasional dan semua menu analitik tanpa menu master data',
  NOW()
)
ON CONFLICT ("code") DO UPDATE SET
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "updatedAt" = NOW();
