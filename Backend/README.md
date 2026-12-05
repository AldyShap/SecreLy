# SecretLy Backend

FastAPI modular monolith. The API is organized under `app/`: shared configuration and error handling
in `core/`, SQLAlchemy setup in `db/`, and domain code in `modules/`. Domain endpoints are still
under development.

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

The initial migration creates users and refresh sessions. Apply it before registering users; the API
does not create tables on startup.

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

## Development checks

Run from this directory:

```powershell
pytest
ruff check .
ruff format --check .
```
