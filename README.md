# AMJ-CORE

NestJS 10 API for AMJ Learn: accounts (JWT session cookie) and per-user progress in MongoDB.

```bash
cd AMJ-CORE
npm install
cp .env.example .env     # then fill in MONGODB_URI and JWT_SECRET
npm run start:dev        # http://localhost:4000/api
```

## Environment

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | for accounts | Without it (or `JWT_SECRET`) the API runs guest-only: health + curriculum. |
| `JWT_SECRET` | for accounts | Long random string. Changing it signs everyone out. |
| `JWT_EXPIRES_IN` | no | Session length, default `7d`. |
| `PORT` | no | Default `4000`. |
| `CORS_ORIGIN` | no | Comma-separated origins, default `http://localhost:5173`. |

## Endpoints

| Method | Path | Auth | What it does |
| --- | --- | --- | --- |
| GET | `/api/health` | – | Status, DB state, `accounts: true/false` (the UI uses this to show sign-in) |
| POST | `/api/auth/register` | – | `{ name, email, password }` → `{ user }` + session cookie |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ user }` + session cookie |
| POST | `/api/auth/logout` | – | Clears the session cookie |
| GET | `/api/auth/me` | ✓ | `{ user }` for the current session |
| GET | `/api/progress` | ✓ | `{ topics: [...] }` for the signed-in user |
| PUT | `/api/progress/:topicId` | ✓ | Replace one topic's progress |
| POST | `/api/progress/merge` | ✓ | Fold guest progress into the account (union — nothing is lost) |
| DELETE | `/api/progress` | ✓ | Reset this user's progress |
| GET | `/api/curriculum/phases` | – | The 12-phase roadmap |
| GET | `/api/curriculum/notes/:slug` | – | Raw markdown from `AMJ/classnotes/<slug>.md` |

## Security

- Passwords hashed with bcrypt (cost 12); hashes are never selected or returned.
- Session = signed JWT in an **httpOnly, SameSite=Lax** cookie (`Secure` in production). `Authorization: Bearer` also works for tools.
- Login/register are rate-limited to 10/min per IP (global limit 120/min). Login errors don't reveal whether an email exists.
- Progress endpoints always use the user id from the session — a user can't read or write anyone else's progress.
- Validation on every body (`class-validator`, whitelist + forbid unknown fields); structured errors: `{ statusCode, error, message, path, timestamp }`.

## Data

- `users`: `{ name, email (unique, lowercase), passwordHash, createdAt, updatedAt }`
- `progress`: one document per `(userId, topicId)` — `{ sections[], exercises[], quizzes[], meta, visitedAt }`

## Deploying

The UI talks to the API at `/api` on the same origin (Vite proxies it in dev). In production, serve both under one domain (reverse proxy), or set `VITE_API_URL` in the UI and keep both on the same site so the SameSite cookie is sent.

## Rate limiting behind the proxy

In production every request reaches the API through the Cloudflare Worker (`onpointlearn.com/api/*`) and Render's load balancer, so `req.ip` is a proxy address shared by all users. The Worker forwards the visitor's IP in `x-oplearn-client-ip` plus a shared secret in `x-oplearn-proxy-secret`; `ProxyAwareThrottlerGuard` (`src/common/`) rate-limits by that IP only when the secret matches `PROXY_SECRET`. Set the **same** long random value in both places:

- Render → AMJ-CORE service → Environment → `PROXY_SECRET`
- Cloudflare → Workers & Pages → oplearn-ui → Settings → Variables and Secrets → add **Secret** `PROXY_SECRET`

Without it, the API still works but all users share one rate-limit bucket.
