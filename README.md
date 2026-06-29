# Antrean PST TANS

Modern queue management system for BPS Buton Selatan PST (Pelayanan Statistik Terpadu). Built with SolidJS, TanStack Start, and Cloudflare Workers.

## Features

- **Real-time Queue Management**: Track visitor queues with live status updates (waiting, serving, completed, canceled)
- **Multi-Service Support**: Manage multiple service counters with dedicated staff assignments
- **Role-Based Access Control**: SUPERADMIN, ADMIN, and VIEWER roles with granular menu permissions
- **Public Display Board**: Live queue information display for visitors with video playlist support
- **Staff Performance Analytics**: Track daily queue metrics and service quality indicators
- **QR Code Integration**: Generate QR codes for online queue registration
- **Dark Mode**: Full dark mode support with warm color palette
- **Mobile-Responsive**: Optimized UI for desktop, tablet, and mobile devices

## Tech Stack

**Frontend:**
- [SolidJS](https://solidjs.com/) - Reactive UI framework
- [TanStack Start](https://tanstack.com/start) - Full-stack framework
- [TanStack Table](https://tanstack.com/table) - Headless table utilities
- [Kobalte](https://kobalte.dev/) - Accessible UI components
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Lucide Icons](https://lucide.dev/) - Icon library
- [Chart.js](https://www.chartjs.org/) - Data visualization

**Backend:**
- [Cloudflare Workers](https://workers.cloudflare.com/) - Serverless runtime
- [Vinxi](https://vinxi.vercel.app/) - Build system
- [Drizzle ORM](https://orm.drizzle.team/) - Type-safe ORM
- [Neon PostgreSQL](https://neon.tech/) - Serverless Postgres
- [Jose](https://github.com/panva/jose) - JWT authentication
- [Valibot](https://valibot.dev/) - Schema validation

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ or [Bun](https://bun.sh/) 1.0+
- [PostgreSQL](https://www.postgresql.org/) database (Neon or local)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) for Cloudflare deployment
- [Supabase](https://supabase.com/) project (optional, for external auth integration)

## Installation

1. **Clone the repository**

```bash
git clone https://github.com/Jstfire/antrean-pst-tans.git
cd antrean-pst-tans
```

2. **Install dependencies**

```bash
# Using bun (recommended)
bun install

# Or using npm
npm install
```

3. **Setup environment variables**

Create `.env` file in project root:

```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-jwt-secret-key-here

# Supabase (optional, for external auth)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Organization branding
ORG_NAME=BPS Kabupaten Buton Selatan
ORG_ACRONYM=BPS Buton Selatan

# Video playlist (for display board)
SUPABASE_STORAGE_BUCKET=videos
```

4. **Initialize database schema**

```bash
# Generate migration files
bun run db:generate

# Push schema to database
bun run db:push

# Or run migrations
bun run db:migrate
```

5. **Seed initial data**

Run the following SQL to create initial roles and admin user:

```sql
-- Insert app roles
INSERT INTO "AppRole" (code, name, description) VALUES
('SUPERADMIN', 'Super Administrator', 'Full system access'),
('ADMIN', 'Administrator', 'Manage queues and staff'),
('VIEWER', 'Viewer', 'View-only access');

-- Insert default admin user (password: admin123)
INSERT INTO "User" (username, password, name, role) VALUES
('admin', '$2a$10$rM8kM.yOXHxZqvK6VYzK4.u3K4K8VxRGQxRK5YzK4.u3K4K8VxRGQ', 'Administrator', 'ADMIN');

-- Map admin to ADMIN role
INSERT INTO "UserRoleAccess" (username, "roleId")
SELECT 'admin', id FROM "AppRole" WHERE code = 'ADMIN';
```

6. **Start development server**

```bash
bun run dev
```

Visit `http://localhost:3000`

## Project Structure

```
antrean-pst-tans/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── ui/          # Base components (Button, Dialog, Select, etc)
│   │   └── ...          # Feature components
│   ├── db/              # Database layer
│   │   ├── schema.ts    # Drizzle schema definitions
│   │   └── index.ts     # Database connection
│   ├── lib/             # Utilities and helpers
│   │   ├── auth.ts      # JWT utilities
│   │   ├── rbac.ts      # Role-based access control
│   │   └── utils.ts     # General utilities
│   ├── routes/          # Application routes
│   │   ├── dashboard/   # Authenticated dashboard routes
│   │   ├── api/         # API endpoints
│   │   ├── __root.tsx   # Root layout
│   │   ├── index.tsx    # Landing page
│   │   └── login.tsx    # Login page
│   └── server/          # Server functions
│       ├── auth.functions.ts
│       ├── queue.functions.ts
│       └── ...
├── public/              # Static assets
├── drizzle/             # Database migrations
├── app.config.ts        # TanStack Start config
├── drizzle.config.ts    # Drizzle ORM config
└── wrangler.toml        # Cloudflare Workers config
```

## Database Schema

### Core Tables

- **User**: System users with bcrypt-hashed passwords
- **AppRole**: Application roles (SUPERADMIN, ADMIN, VIEWER)
- **UserRoleAccess**: User-to-role mapping
- **Service**: Queue service types
- **Visitor**: Registered visitors
- **Queue**: Queue entries with status tracking
- **Admin**: Staff members serving queues
- **AdminQueue**: Staff-to-queue assignments
- **Video**: Display board video playlist

### Enums

- **Role**: `SUPERADMIN | ADMIN | VIEWER`
- **QueueStatus**: `WAITING | SERVING | COMPLETED | CANCELED`
- **QueueType**: `ONLINE | OFFLINE`
- **ServiceStatus**: `ACTIVE | INACTIVE`

## Scripts

```bash
# Development
bun run dev              # Start dev server (http://localhost:3000)
bun run build            # Production build
bun run start            # Start production server

# Database
bun run db:generate      # Generate migration files
bun run db:push          # Push schema to database
bun run db:migrate       # Run migrations
bun run db:studio        # Open Drizzle Studio

# Code quality
bun run lint             # Run ESLint
bun run format           # Format with Prettier

# Deployment
bun run deploy           # Build + deploy to Cloudflare Workers
```

## Deployment

### Cloudflare Workers

1. **Setup Wrangler**

```bash
# Login to Cloudflare
bunx wrangler login

# Configure your account
bunx wrangler whoami
```

2. **Configure environment variables**

```bash
# Set secrets in Cloudflare
bunx wrangler secret put DATABASE_URL
bunx wrangler secret put JWT_SECRET
bunx wrangler secret put SUPABASE_URL
bunx wrangler secret put SUPABASE_ANON_KEY
```

3. **Deploy**

```bash
bun run deploy
```

Your app will be deployed to `https://<your-subdomain>.workers.dev` or your custom domain.

## Authentication

The system uses JWT-based authentication with bcrypt password hashing.

**Default credentials:**
- Username: `admin`
- Password: `admin123`

**Change default password immediately after first login.**

### Role Hierarchy

- **SUPERADMIN**: Full access, user management, role assignment
- **ADMIN**: Queue management, staff assignment, analytics
- **VIEWER**: Read-only access to queues and analytics

## Features Guide

### Queue Management

1. **Create Queue**: Register visitor → Select service → Generate queue number
2. **Call Queue**: Staff calls next visitor from waiting list
3. **Serve Queue**: Mark queue as serving → Complete or cancel when done
4. **Track Analytics**: View daily/monthly queue statistics per service/staff

### Display Board

Public-facing route (`/tampilan-antrean`) shows:
- Next queue number
- Currently serving queues
- Staff availability
- Video playlist (optional)

Auto-refreshes every 30 seconds. Can be displayed on TV/monitor at service desk.

### Staff Assignment

1. Navigate to **Dashboard → Kelola Petugas**
2. Add staff members with name and service assignment
3. Staff can serve multiple services simultaneously
4. Track individual staff performance metrics

### Video Playlist

Upload videos to Supabase Storage bucket, then add via **Dashboard → Kelola Video**:
- Title and description
- Video URL
- Display order
- Active/inactive status

Videos play on loop in display board.

## Development

### Adding New Routes

1. Create route file in `src/routes/`
2. Add server functions in `src/server/`
3. Update RBAC menu mappings in `src/lib/rbac.ts`
4. Add navigation link in sidebar/header components

### Database Changes

1. Modify schema in `src/db/schema.ts`
2. Generate migration: `bun run db:generate`
3. Review migration in `drizzle/` folder
4. Apply migration: `bun run db:migrate`

### UI Components

All UI components follow warm/glass design system:
- Warm color palette (peach, cream, brown tones)
- Glass morphism effects (backdrop-blur, translucent surfaces)
- Consistent spacing and typography
- Full dark mode support

Refer to existing components in `src/components/ui/` for patterns.

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` format includes `?sslmode=require`
- Check Neon project is active and not suspended
- Ensure IP allowlist includes Cloudflare Workers IPs (if using IP restrictions)

### Build Errors

```bash
# Clear build cache
rm -rf .vinxi .output node_modules/.cache

# Reinstall dependencies
rm -rf node_modules bun.lockb
bun install

# Rebuild
bun run build
```

### Authentication Errors

- Check `JWT_SECRET` is set and consistent between dev/prod
- Verify bcrypt password hashes in database
- Clear browser cookies/localStorage and re-login

### Cloudflare Workers 500 Errors

- Check Wrangler logs: `bunx wrangler tail`
- Verify all environment secrets are set correctly
- Ensure no WASM dependencies (not supported on Workers)

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## License

This project is proprietary software developed for BPS Kabupaten Buton Selatan.

## Support

For issues, questions, or feature requests, contact:
- **GitHub Issues**: https://github.com/Jstfire/antrean-pst-tans/issues
- **Email**: [your-email@example.com]

---

Built with ❤️ for BPS Buton Selatan
