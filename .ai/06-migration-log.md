# 06 - Drizzle Schema Migration Log

**Date:** 2026-05-18 13:16 WIB  
**Status:** ✅ SUCCESS

## Summary

Created complete Drizzle ORM schema mirroring the old Prisma schema and successfully pushed to the new Supabase database.

## Files Created

| File | Description |
|------|-------------|
| `src/db/schema.ts` | Drizzle ORM schema with all 7 tables, enums, indexes, and foreign keys |
| `src/db/relations.ts` | Drizzle relations (User↔Queue, Service↔Queue, Visitor↔Queue, User↔Notification) |
| `src/db/index.ts` | Database connection using @neondatabase/serverless + drizzle-orm/neon-http |
| `drizzle.config.ts` | Drizzle Kit configuration pointing to DATABASE_URL |
| `drizzle/0000_spotty_living_lightning.sql` | Generated migration SQL |
| `drizzle/meta/` | Drizzle migration metadata |

## Tables Created

1. **User** - id (uuid pk), username (unique), password, name, role (SUPERADMIN/ADMIN), createdAt, updatedAt
2. **Service** - id (uuid pk), name, status (ACTIVE/INACTIVE), createdAt, updatedAt
3. **Visitor** - id (uuid pk), name, phone, institution (nullable), email (nullable), createdAt, updatedAt
4. **Queue** - id (uuid pk), queueNumber, status (WAITING/SERVING/COMPLETED/CANCELED), queueType (ONLINE/OFFLINE), visitorId (fk), serviceId (fk), adminId (fk nullable), startTime, endTime, createdAt, updatedAt, tempUuid (unique nullable), filledSKD, trackingLink (unique nullable)
5. **QRCode** - id (uuid pk), staticUuid (unique), path, createdAt, updatedAt
6. **TempVisitorLink** - id (uuid pk), uuid (unique), expiresAt, createdAt, updatedAt, used
7. **Notification** - id (uuid pk), type, title, message, isRead, createdAt, updatedAt, userId (fk nullable)

## Enums Created

- `Role`: SUPERADMIN, ADMIN
- `ServiceStatus`: ACTIVE, INACTIVE
- `QueueStatus`: WAITING, SERVING, COMPLETED, CANCELED
- `QueueType`: ONLINE, OFFLINE

## Indexes Created

- `Queue_visitorId_idx` on Queue(visitorId)
- `Queue_serviceId_idx` on Queue(serviceId)
- `Queue_adminId_idx` on Queue(adminId)
- `Notification_userId_idx` on Notification(userId)

## Foreign Keys

- Queue.visitorId → Visitor.id
- Queue.serviceId → Service.id
- Queue.adminId → User.id
- Notification.userId → User.id

## Commands Executed

```bash
# Generate migration (from /root/antrean-work with npm-installed deps)
DATABASE_URL="postgresql://postgres.pmfzwbbxupeeuvhqluea:%%ek0nomi0108@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres" npx drizzle-kit generate
# Output: [✓] Your SQL migration file ➜ drizzle/0000_spotty_living_lightning.sql 🚀

# Push schema to new database
DATABASE_URL="postgresql://postgres.pmfzwbbxupeeuvhqluea:%%ek0nomi0108@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres" npx drizzle-kit push
# Output: [✓] Changes applied
```

## Notes

- `bun` was not available in WSL; used `npm`/`npx` instead for drizzle-kit commands.
- node_modules on the Windows mount had permission issues (EACCES), so drizzle-kit was run from a Linux-native working copy at `/root/antrean-work/`.
- Migration files were copied back to the project at `/mnt/c/laragon/www/antrean-pst-tans/drizzle/`.
- The schema uses `@neondatabase/serverless` driver which works with Supabase pooler via websocket.
- All timestamps use `precision: 3` to match Prisma's default millisecond precision.
- `updatedAt` uses `$onUpdate(() => new Date())` for application-level auto-update (Drizzle does not support DB-level `@updatedAt` like Prisma).
