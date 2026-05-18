# 07 - Authentication Implementation

## Overview

Complete authentication system for the queue management app using JWT tokens with HTTP-only cookies.

## Files Created

### 1. `src/lib/auth.ts` - Core Auth Utilities

**Functions:**
- `signJWT(payload, expiresIn?)` - Signs a JWT using HS256 via `jose` library
- `verifyJWT(token)` - Verifies and decodes a JWT, returns payload or null
- `hashPassword(password)` - Hashes password using scrypt from `@noble/hashes` (format: `salt$hash` hex)
- `verifyPassword(password, hash)` - Verifies password against hash; supports both scrypt (new) and bcrypt (legacy migration)

**Token Structure:**
```typescript
{ sub: userId, name, username, role, iat, exp }
```

**Expiry:**
- Access token: 15 minutes
- Refresh token: 7 days

**Constants exported:**
- `ACCESS_TOKEN_COOKIE = 'access_token'`
- `REFRESH_TOKEN_COOKIE = 'refresh_token'`
- `COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' }`

**Types exported:**
- `Role = 'SUPERADMIN' | 'ADMIN'`
- `User = { id: string, name: string, username: string, role: Role }`
- `AuthState = { user: User | null, isAuthenticated: boolean, isLoading: boolean }`
- `TokenPayload` (extends JWTPayload)

---

### 2. `src/middleware/auth.ts` - Auth Middleware

TanStack Start middleware using `createMiddleware()`.

**Public paths (no auth required):**
- `/`
- `/visitor-form/*`
- `/queue-display`
- `/api/visitor-form/*`
- `/api/health`

**Protected paths:** Everything else requires valid JWT.

**Role-based access:**
- `/dashboard/users` and `/dashboard/services` require `SUPERADMIN` role

**Token refresh flow:**
1. Check `access_token` cookie
2. If expired/invalid, check `refresh_token` cookie
3. If refresh token valid, issue new access token automatically
4. If both invalid: API routes get 401, page routes redirect to `/`

---

### 3. `src/server/auth.ts` - Server Functions

**Functions:**
- `login(username, password)` - Validates against OLD database (READ ONLY via Drizzle), sets cookies on success
- `logout()` - Clears both auth cookies
- `getSession()` - Returns current user from access token cookie
- `refreshToken()` - Issues new access token from refresh token

**Login flow:**
1. Query user from `users` table by username
2. Verify password (supports bcrypt legacy + scrypt new)
3. Sign access + refresh tokens
4. Set HTTP-only cookies
5. Return `{ success, user }` or `{ success: false, error }`

---

### 4. `src/lib/auth-context.tsx` - SolidJS Auth Context

**Components:**
- `AuthProvider` - Wraps app, fetches session on mount
- `useAuth()` - Hook returning `{ user, isAuthenticated, isLoading, login, logout }`

**API endpoints expected:**
- `GET /api/auth/session` - Returns current session
- `POST /api/auth/login` - Login with `{ username, password }`
- `POST /api/auth/logout` - Logout

---

## Dependencies Required

```json
{
  "jose": "^5.x",
  "@noble/hashes": "^1.x",
  "bcryptjs": "^2.x"
}
```

Dev dependencies:
```json
{
  "@types/bcryptjs": "^2.x"
}
```

Note: `bcryptjs` is only needed for legacy password migration from the old system. Once all users have been migrated to scrypt hashes, it can be removed.

---

## Security Notes

- JWT secret from env: `JWT_SECRET`
- Cookies: httpOnly + secure + sameSite=strict + path=/
- No type `any` used anywhere
- Password hashing uses scrypt with N=2^16, r=8, p=1 (strong parameters)
- Bcrypt support is read-only for migration; new passwords always use scrypt
- Token refresh is transparent to the user (handled in middleware)

---

## Integration Points

- Database: imports `db` from `~/db` and `users` schema from `~/db/schema`
- Middleware: register in TanStack Start app configuration
- Context: wrap root layout with `<AuthProvider>`
- API routes: create `/api/auth/session`, `/api/auth/login`, `/api/auth/logout`
