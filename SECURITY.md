# Security

This document describes how the Hospital Management System protects data today, what is still open, and what to check before deploying. It describes the code as it is in this repository, not aspirations.

## Reporting a vulnerability

Open a private [security advisory](https://github.com/sagarsinha668/Hospital-Management-System/security/advisories/new) on GitHub. Do not file public issues for vulnerabilities.

---

## How it works

### Authentication

- Login (`POST /api/users/login`) checks the password with bcrypt and sets a JWT in a cookie named `token`.
- The cookie is `HttpOnly` (JavaScript cannot read it), `SameSite=Lax`, and `Secure` when `NODE_ENV=production`. It expires after `JWT_EXPIRES_IN` (default 24h).
- The frontend keeps only the user's name, email and roles in `localStorage` (`auth_user`) to render the UI. The token itself is never stored there.
- Every app load calls `GET /api/users/me`. A `401`/`403` clears the cached user and sends the visitor to the login page, so a stale or forged `localStorage` entry cannot keep someone "logged in".

### Same-origin API

In production the browser talks only to the Vercel domain. `vercel.json` forwards `/api/*` to the Render backend. This keeps the auth cookie first-party, so it works in browsers that block third-party cookies and needs no `SameSite=None`. Set `VITE_API_URL=/api` on Vercel.

### Authorization

- Private routes use `authMiddleware` (valid JWT) and `requireRole([...])`.
- **Admin** can call every endpoint.
- **Manager** (the public demo account, `manager@hms.demo`) can fully use every doctor, receptionist and pharmacist endpoint. On admin-only endpoints it gets `GET` only; any `POST`, `PUT`, `PATCH` or `DELETE` there is refused (`403`), so it cannot create users, change passwords, edit hospitals, generate or delete slots, or change form settings. This is enforced on the server in `roleMiddleware.ts` and `authMiddleware.ts`; the disabled buttons in the UI are only a convenience.
- Because the demo manager can write clinical data, the demo database should be reset regularly (see the seed workflow).
- **Receptionist** and **Doctor** get only their own endpoints. See the API table in the README.

### Configuration

- `backend/src/config/env.ts` refuses to start in production (`NODE_ENV=production`) if `MONGODB_URI` or `JWT_SECRET` is missing, instead of falling back to a development default.
- `.gitignore` excludes `.env` and `.env.*` (except `.env.example`) in the root and `backend/`.
- Seed data (`backend/src/scripts/pmsSeed.ts`, `backend/pmsSeed/`) contains no real credentials. Admin and staff passwords come from environment variables when seeding; the JSON export has no admin account and gives staff an unusable random password.

### Public endpoints (no login, by design)

| Endpoint | Why it is public | Exposure |
|---|---|---|
| `POST /api/leads` | External website forms create leads | Anyone can create leads (no rate limit, see below) |
| `GET /api/leads/:id` | Booking flow loads the lead | Returns name, email, phone and city to anyone holding the lead id |
| `PATCH /api/leads/:id/status` | Booking flow marks the lead converted | Anyone holding the id can change the flag |
| `GET /api/hospitals`, `GET /api/metadata` | Booking flow and dashboards | No personal data |
| `/api/public/booking/*` | Patient booking (slots, lock, confirm) | Needs a valid lead id to confirm |

---

## Known limitations

These are open. Fix them before handling real patient data at scale.

1. **CORS reflects any origin** (`cors({ origin: true, credentials: true })` in `backend/src/app.ts`). With the Vercel proxy the browser does not need CORS at all. Restrict it to your frontend domain, for example with a `CORS_ORIGINS` env var.
2. **No rate limiting** on `POST /api/users/login` (password guessing) or `POST /api/leads` (spam). Add `express-rate-limit` or Vercel Firewall rate-limit rules.
3. **Lead ids act as access keys.** MongoDB ObjectIds are partly predictable (timestamp + counter), so `GET /api/leads/:id` can leak contact details of leads created around the same time. Use a random booking token instead of the raw `_id` in booking links.
4. **No request validation library.** Controllers pass request bodies to Mongoose, which enforces types and required fields but not formats (email, phone). Add `zod` or `express-validator` on public endpoints.
5. **Mock mode passwords in the frontend bundle.** `src/services/api.ts` accepts `admin123` / `doctor123` / `manager@123`, but only in offline mock mode (no backend configured). They grant nothing against the real API. Do not reuse them as real passwords.

---

## Secrets

- Never paste `MONGODB_URI`, `JWT_SECRET` or passwords into chats, tickets, screenshots or commits. If one is exposed, **rotate it immediately**:
  - MongoDB Atlas: Database Access → edit the user → new password → update `MONGODB_URI` on Render.
  - `JWT_SECRET`: generate a new one and update Render. All existing sessions are logged out.
- Use different credentials for development and production.

Generate secrets:

```bash
# JWT secret
openssl rand -hex 32
# or
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Database password
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

---

## Deployment checklist

**Vercel (frontend)**
- [ ] `VITE_API_URL=/api` for Production and Preview, then redeploy (read at build time)
- [ ] `vercel.json` `/api` rewrite points at the current Render URL

**Render (backend)**
- [ ] `NODE_ENV=production`
- [ ] `JWT_SECRET` is a fresh random value (32+ bytes), never shared
- [ ] `MONGODB_URI` uses a dedicated database user with a strong password
- [ ] Build command `npm ci --include=dev && npm run build`, start command `npm start`, root `backend/`

**MongoDB Atlas**
- [ ] Database user has access only to this database
- [ ] Network Access allows Render (free Render instances have no fixed IP, so `0.0.0.0/0`; paid plans can use static outbound IPs)
- [ ] Backups enabled

**General**
- [ ] No `.env` files tracked: `git ls-files | grep -E '(^|/)\.env($|\.)' | grep -v example` prints nothing
- [ ] Demo manager password is the only credential shown publicly
- [ ] Known limitations above reviewed

## Verify

```bash
# Backend refuses to start without secrets in production (expect a CRITICAL error)
cd backend && NODE_ENV=production MONGODB_URI= JWT_SECRET= npm run dev

# Demo manager cannot write to admin endpoints (expect 403)
curl -s -c /tmp/c -H 'Content-Type: application/json' \
  -d '{"email":"manager@hms.demo","password":"manager@123"}' https://<your-domain>/api/users/login >/dev/null
curl -s -b /tmp/c -X POST -H 'Content-Type: application/json' -d '{"name":"x","city":"y"}' \
  -o /dev/null -w '%{http_code}\n' https://<your-domain>/api/hospitals
```
