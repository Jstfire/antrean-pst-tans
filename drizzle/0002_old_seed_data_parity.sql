-- Idempotent non-user seed data parity with old bbbb-antrean Prisma seed.
-- Intentionally excludes User/AppRole/UserRoleAccess data.
-- User explicitly requested removing `Layanan Umum` and related queues.

BEGIN;

DELETE FROM "Queue"
WHERE "serviceId" IN (SELECT "id" FROM "Service" WHERE "name" = 'Layanan Umum');

DELETE FROM "Service"
WHERE "name" = 'Layanan Umum';

INSERT INTO "Service" ("name", "status", "createdAt", "updatedAt")
SELECT 'Perpustakaan', 'ACTIVE', now(), now()
WHERE NOT EXISTS (SELECT 1 FROM "Service" WHERE "name" = 'Perpustakaan');

UPDATE "Service"
SET "status" = 'ACTIVE', "updatedAt" = now()
WHERE "name" = 'Perpustakaan' AND "status" <> 'ACTIVE';

INSERT INTO "Service" ("name", "status", "createdAt", "updatedAt")
SELECT 'Konsultasi Statistik', 'ACTIVE', now(), now()
WHERE NOT EXISTS (SELECT 1 FROM "Service" WHERE "name" = 'Konsultasi Statistik');

UPDATE "Service"
SET "status" = 'ACTIVE', "updatedAt" = now()
WHERE "name" = 'Konsultasi Statistik' AND "status" <> 'ACTIVE';

INSERT INTO "Service" ("name", "status", "createdAt", "updatedAt")
SELECT 'Rekomendasi Statistik', 'ACTIVE', now(), now()
WHERE NOT EXISTS (SELECT 1 FROM "Service" WHERE "name" = 'Rekomendasi Statistik');

UPDATE "Service"
SET "status" = 'ACTIVE', "updatedAt" = now()
WHERE "name" = 'Rekomendasi Statistik' AND "status" <> 'ACTIVE';

INSERT INTO "QRCode" ("staticUuid", "path", "createdAt", "updatedAt")
VALUES ('kqfjA8A8OkW0lPtT', '/qrcodes/pst-qrcode.png', now(), now())
ON CONFLICT ("staticUuid") DO UPDATE
SET "path" = EXCLUDED."path", "updatedAt" = now();

INSERT INTO "TempVisitorLink" ("uuid", "expiresAt", "createdAt", "updatedAt", "used")
VALUES ('kqfjA8A8OkW0lPtT', '2099-12-31 23:59:59', now(), now(), false)
ON CONFLICT ("uuid") DO UPDATE
SET "expiresAt" = EXCLUDED."expiresAt", "used" = false, "updatedAt" = now();

COMMIT;
