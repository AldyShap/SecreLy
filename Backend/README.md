# SecretLy Backend

FastAPI modular monolith. Shared configuration and errors live in `app/core/`, SQLAlchemy in
`app/db/`, and feature endpoints in `app/modules/`. The MVP includes groups and hashed invitations,
wishlist and exclusions, private Secret Santa draw assignments, REST anonymous chat, and gift status.

## Local development

Requirements: Python 3.12 or newer and a local PostgreSQL instance. From this directory:

```powershell
Copy-Item .env.example .env
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
```

Set `DATABASE_URL` in `.env` to your local PostgreSQL connection. The example uses a database named
`secretly` with the local development user `secretly`. Create that database/user in your local
PostgreSQL installation before using database-backed endpoints.

Access JWTs use an RSA key pair. Generate local keys in `Backend/secrets` (the `.pem` files are
ignored by Git):

```powershell
New-Item -ItemType Directory -Force secrets
openssl genrsa -out secrets/jwt-private.pem 2048
openssl rsa -in secrets/jwt-private.pem -pubout -out secrets/jwt-public.pem
```

Run the API from `Backend`:

```powershell
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`. `GET /health` and `GET /api/v1/health` report API availability;
`GET /api/v1/health/ready` checks PostgreSQL and returns 503 while it is unavailable. These health
routes do not imply that domain tables have been migrated.

## Database migrations

Alembic is configured to read the same `.env` settings as the API:

```powershell
alembic upgrade head
```

The first migration creates users and refresh sessions. The next adds groups, membership, invitations,
wishlist, exclusions, draws, assignments, conversations, messages, and gift status. Apply migrations
before using database-backed endpoints; the API does not create tables on startup.

## Authentication

- `POST /api/v1/auth/register` accepts `{email,password,display_name}` and creates a user and refresh
  session.
- `POST /api/v1/auth/login` accepts `{email,password}`.
- Both return a short-lived access JWT and set an HttpOnly refresh cookie. Passwords use Argon2id;
  refresh secrets are random opaque values and only their hashes are stored.
- `POST /api/v1/auth/refresh` rotates the refresh secret and CSRF token. Send the readable
  `secretly_csrf` cookie in `X-CSRF-Token` and an allowlisted `Origin` header.
- `GET /api/v1/auth/csrf` returns the current CSRF token for browser clients.
- `POST /api/v1/auth/logout` revokes the current refresh session and clears both cookies.
- `GET /api/v1/auth/me` requires `Authorization: Bearer <access_token>`.

`AUTH_COOKIE_SECURE` defaults to enabled outside `development` and `test`. Use HTTPS outside local
development and configure `CORS_ORIGINS` with the exact frontend origin.

## Backend MVP endpoints

All routes below are under `/api/v1` and require `Authorization: Bearer <access_token>`.

- Groups: `POST/GET /groups`, `GET/PATCH /groups/{group_id}`, `POST /groups/{group_id}/invite`,
  `POST /groups/{group_id}/join`, and `GET /groups/{group_id}/members`. Owners create invites and
  update group settings. Invites are random tokens; only their hashes are stored. Groups are limited
  to 50 participants.
- Wishlist: `GET/POST /groups/{group_id}/wishlist`, `PATCH/DELETE /wishlist/{item_id}`, and
  `GET/PUT /groups/{group_id}/exclusions`. General wishlist reads return only the signed-in user's
  items; after draw, `GET /groups/{group_id}/draw/my-assignment` returns their recipient and that
  recipient's wishlist.
- Draw: `POST /groups/{group_id}/draw`, `GET /groups/{group_id}/draw/status`, and
  `GET /groups/{group_id}/draw/my-assignment`. Only the owner can start it; there must be at least
  three participants. The API never exposes a full assignment list.
- Anonymous chat: `GET /conversations`, `POST /conversations/{id}/messages`, and
  `GET /conversations/{id}/messages?before={message_uuid}&limit=50`. REST polling is used; chat
  access is limited to the two members of the corresponding assignment.
- Gift tracking: `POST /groups/{group_id}/gift/purchased` (giver),
  `POST /groups/{group_id}/gift/received` (recipient), `GET /groups/{group_id}/gift/status`
  (current giver's outgoing assignment), and `GET /groups/{group_id}/progress`
  (owner aggregate only).

Statuses are monotone (`pending` → `purchased` → `received`). Errors use the common
`{"error":{"code","message","details"}}` envelope. Full request/response definitions and access
rules are in the root `API_SPEC.md`.

## Development checks

Run from this directory:

```powershell
pytest
ruff check .
ruff format --check .
```
