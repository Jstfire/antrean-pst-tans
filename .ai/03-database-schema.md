# Database Schema - Old Queue System (bbbb-antrean)

Source: `/mnt/c/laragon/www/bbbb-antrean/prisma/schema.prisma`
Database: PostgreSQL (Supabase)
ORM: Prisma

---

## Enums

### Role
| Value | Description |
|-------|-------------|
| SUPERADMIN | Super administrator |
| ADMIN | Regular administrator |

### QueueStatus
| Value | Description |
|-------|-------------|
| WAITING | Queue is waiting to be served |
| SERVING | Currently being served |
| COMPLETED | Service completed |
| CANCELED | Queue was canceled |

### ServiceStatus
| Value | Description |
|-------|-------------|
| ACTIVE | Service is active and available |
| INACTIVE | Service is inactive/disabled |

### QueueType
| Value | Description |
|-------|-------------|
| ONLINE | Visitor registered online |
| OFFLINE | Visitor registered on-site |

---

## Tables

### User
Admin/staff users who manage the queue system.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| username | String | UNIQUE, NOT NULL | - | Login username |
| password | String | NOT NULL | - | Hashed password |
| name | String | NOT NULL | - | Display name |
| role | Role (enum) | NOT NULL | ADMIN | User role |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |

**Relations:**
- `queues` → Queue[] (one-to-many, relation "AdminQueue") - Queues served by this admin
- `notifications` → Notification[] (one-to-many) - Notifications for this user

---

### Service
Types of services available at the office (e.g., different counters/departments).

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| name | String | NOT NULL | - | Service name |
| status | ServiceStatus (enum) | NOT NULL | ACTIVE | Whether service is active |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |

**Relations:**
- `queues` → Queue[] (one-to-many) - All queues for this service

---

### Visitor
People who come to the office and take a queue number.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| name | String | NOT NULL | - | Visitor's name |
| phone | String | NOT NULL | - | Phone number |
| institution | String | NULLABLE | - | Institution/organization |
| email | String | NULLABLE | - | Email address |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |

**Relations:**
- `queues` → Queue[] (one-to-many) - All queues taken by this visitor

---

### Queue
The core queue entries - each represents one visitor's queue ticket.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| queueNumber | Int | NOT NULL | - | Sequential queue number |
| status | QueueStatus (enum) | NOT NULL | WAITING | Current queue status |
| queueType | QueueType (enum) | NOT NULL | OFFLINE | How visitor registered |
| visitorId | String (UUID) | FK, NOT NULL | - | Reference to Visitor |
| serviceId | String (UUID) | FK, NOT NULL | - | Reference to Service |
| adminId | String (UUID) | FK, NULLABLE | - | Reference to User (serving admin) |
| startTime | DateTime | NULLABLE | - | When service started |
| endTime | DateTime | NULLABLE | - | When service ended |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |
| tempUuid | String | UNIQUE, NULLABLE | - | Temporary UUID for online queue flow |
| filledSKD | Boolean | NOT NULL | false | Whether SKD survey was filled |
| trackingLink | String | UNIQUE, NULLABLE | - | Unique tracking link for visitor |

**Relations:**
- `visitor` → Visitor (many-to-one, FK: visitorId → Visitor.id)
- `service` → Service (many-to-one, FK: serviceId → Service.id)
- `admin` → User (many-to-one, FK: adminId → User.id, relation "AdminQueue")

**Indexes:**
- `@@index([visitorId])` - For visitor lookup
- `@@index([serviceId])` - For service lookup
- `@@index([adminId])` - For admin lookup

---

### QRCode
Static QR codes used for visitor registration kiosks or displays.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| staticUuid | String | UNIQUE, NOT NULL | - | Static UUID encoded in QR |
| path | String | NOT NULL | - | File path to QR image |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |

---

### TempVisitorLink
Temporary links for online visitor registration (expires after use).

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| uuid | String | UNIQUE, NOT NULL | - | Unique link identifier |
| expiresAt | DateTime | NOT NULL | - | When link expires |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |
| used | Boolean | NOT NULL | false | Whether link has been used |

---

### Notification
In-app notifications for admin users.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | String (UUID) | PK | uuid() | Primary key |
| type | String | NOT NULL | - | Notification type (e.g., NEW_QUEUE, REMINDER_SKD) |
| title | String | NOT NULL | - | Notification title |
| message | String | NOT NULL | - | Notification body |
| isRead | Boolean | NOT NULL | false | Read status |
| createdAt | DateTime | NOT NULL | now() | Creation timestamp |
| updatedAt | DateTime | NOT NULL | auto | Last update timestamp |
| userId | String (UUID) | FK, NULLABLE | - | Target user (null = broadcast) |

**Relations:**
- `user` → User (many-to-one, FK: userId → User.id)

**Indexes:**
- `@@index([userId])` - For user notification lookup

---

## Entity Relationship Diagram (Text)

```
User (1) ──────< Queue (many)     [adminId FK, relation "AdminQueue"]
User (1) ──────< Notification (many) [userId FK]

Service (1) ───< Queue (many)     [serviceId FK]

Visitor (1) ───< Queue (many)     [visitorId FK]

QRCode          (standalone)
TempVisitorLink (standalone)
```

---

## Key Business Logic Notes

1. **Queue Number**: Sequential integer, likely reset daily (not enforced at DB level)
2. **Queue Flow**: WAITING → SERVING → COMPLETED (or CANCELED at any point)
3. **Online vs Offline**: Online visitors use TempVisitorLink + tempUuid flow; offline register at counter
4. **SKD Survey**: `filledSKD` tracks whether visitor completed satisfaction survey
5. **Tracking**: `trackingLink` allows visitors to check their queue status online
6. **Notifications**: Can be targeted (userId set) or broadcast (userId null)
7. **All IDs are UUIDs** (not auto-increment integers)

---

## Database Connection Info (Old System)

- Provider: Supabase (PostgreSQL)
- Direct URL: `postgresql://postgres.swygqqvvwgaihqoxitbs:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`
- PgBouncer URL: `postgresql://postgres.swygqqvvwgaihqoxitbs:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true`
- Status: READ ONLY (connection may timeout from local network)

---

*Generated from Prisma schema on 2026-05-18. Direct DB connection was not verified due to network timeout.*
