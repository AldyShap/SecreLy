import asyncio
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.config import settings
from app.db.base import Base
from app.db.models import RefreshSessionORM, UserORM
from app.db.session import get_db
from app.main import app
from app.modules.auth import utils as auth_utils
from app.modules.auth.jwt_auth import CSRF_COOKIE, REFRESH_COOKIE

ORIGIN = "http://localhost:5173"
USER_BODY = {
    "email": "santa@example.com",
    "password": "a-safe-password-123",
    "display_name": "Secret Santa",
}


@pytest.fixture
def auth_client(
    tmp_path: Path,
) -> AsyncIterator[tuple[TestClient, async_sessionmaker[AsyncSession]]]:
    database_path = tmp_path / "auth.sqlite3"
    engine = create_async_engine(
        f"sqlite+aiosqlite:///{database_path}",
        poolclass=NullPool,
    )
    sessions = async_sessionmaker(engine, expire_on_commit=False)

    async def create_schema() -> None:
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        async with sessions() as session:
            yield session

    asyncio.run(create_schema())
    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            client.headers["Origin"] = ORIGIN
            yield client, sessions
    finally:
        app.dependency_overrides.pop(get_db, None)
        asyncio.run(engine.dispose())


def test_register_creates_user_and_returns_access_and_refresh(auth_client) -> None:
    client, sessions = auth_client
    response = client.post("/api/v1/auth/register", json=USER_BODY)

    assert response.status_code == 201
    body = response.json()
    assert body["user"]["display_name"] == USER_BODY["display_name"]
    assert body["token_type"] == "Bearer"
    assert body["expires_in"] == settings.auth_jwt.access_token_expire_minutes * 60
    assert client.cookies.get(REFRESH_COOKIE)
    assert client.cookies.get(CSRF_COOKIE)
    set_cookies = response.headers.get_list("set-cookie")
    refresh_set_cookie = next(value for value in set_cookies if value.startswith(REFRESH_COOKIE))
    csrf_set_cookie = next(value for value in set_cookies if value.startswith(CSRF_COOKIE))
    assert "HttpOnly" in refresh_set_cookie
    assert "Path=/api/v1/auth" in refresh_set_cookie
    assert "SameSite=lax" in refresh_set_cookie
    assert "HttpOnly" not in csrf_set_cookie
    assert "SameSite=strict" in csrf_set_cookie

    async def load_user() -> UserORM:
        async with sessions() as session:
            return await session.get(UserORM, UUID(body["user"]["id"]))

    user = asyncio.run(load_user())
    assert user is not None
    assert user.email == USER_BODY["email"]
    assert user.password_hash != USER_BODY["password"]
    assert user.password_hash.startswith("$argon2id$")


def test_register_rejects_duplicate_email_case_insensitively(auth_client) -> None:
    client, _ = auth_client
    assert client.post("/api/v1/auth/register", json=USER_BODY).status_code == 201

    duplicate = {**USER_BODY, "email": USER_BODY["email"].upper()}
    response = client.post("/api/v1/auth/register", json=duplicate)

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "EMAIL_EXISTS"


def test_login_checks_credentials_and_is_case_insensitive(auth_client) -> None:
    client, _ = auth_client
    client.post("/api/v1/auth/register", json=USER_BODY)
    response = client.post(
        "/api/v1/auth/login",
        json={**USER_BODY, "email": USER_BODY["email"].upper()},
    )

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert client.cookies.get(REFRESH_COOKIE)

    invalid = client.post(
        "/api/v1/auth/login",
        json={"email": USER_BODY["email"], "password": "incorrect-password"},
    )
    assert invalid.status_code == 401
    assert invalid.json()["error"]["code"] == "INVALID_CREDENTIALS"


def test_me_requires_a_valid_unexpired_access_token(auth_client) -> None:
    client, _ = auth_client
    assert client.get("/api/v1/auth/me").status_code == 401
    registered = client.post("/api/v1/auth/register", json=USER_BODY).json()
    access_token = registered["access_token"]

    current_user = client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {access_token}"}
    )
    assert current_user.status_code == 200
    assert current_user.json()["id"] == registered["user"]["id"]
    assert "password_hash" not in current_user.json()

    expired = auth_utils.encode_jwt({"sub": str(uuid4())}, expire_timedelta=timedelta(seconds=-1))
    expired_response = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert expired_response.status_code == 401


def test_refresh_rotates_cookie_and_reuse_revokes_session(auth_client) -> None:
    client, sessions = auth_client
    client.post("/api/v1/auth/register", json=USER_BODY)
    old_refresh = client.cookies.get(REFRESH_COOKIE)
    old_csrf = client.cookies.get(CSRF_COOKIE)

    bootstrap = client.get("/api/v1/auth/csrf")
    assert bootstrap.status_code == 200
    response = client.post(
        "/api/v1/auth/refresh",
        headers={"X-CSRF-Token": old_csrf},
    )
    assert response.status_code == 200
    assert response.json()["access_token"]
    new_refresh = client.cookies.get(REFRESH_COOKIE)
    new_csrf = client.cookies.get(CSRF_COOKIE)
    assert new_refresh != old_refresh
    assert new_csrf != old_csrf

    replay = client.post(
        "/api/v1/auth/refresh",
        headers={
            "X-CSRF-Token": old_csrf,
            "Cookie": f"{REFRESH_COOKIE}={old_refresh}; {CSRF_COOKIE}={old_csrf}",
        },
    )
    assert replay.status_code == 401
    assert replay.json()["error"]["code"] == "SESSION_INVALID"

    current_pair_after_reuse = client.post(
        "/api/v1/auth/refresh",
        headers={
            "X-CSRF-Token": new_csrf,
            "Cookie": f"{REFRESH_COOKIE}={new_refresh}; {CSRF_COOKIE}={new_csrf}",
        },
    )
    assert current_pair_after_reuse.status_code == 401

    async def load_session() -> RefreshSessionORM:
        session_id = UUID(new_refresh.partition(".")[0])
        async with sessions() as session:
            return await session.get(RefreshSessionORM, session_id)

    refresh_session = asyncio.run(load_session())
    assert refresh_session is not None
    assert refresh_session.revoke_reason == "reuse"


def test_refresh_rejects_expired_session_and_csrf_failure(auth_client) -> None:
    client, sessions = auth_client
    client.post("/api/v1/auth/register", json=USER_BODY)
    refresh_cookie = client.cookies.get(REFRESH_COOKIE)
    csrf_token = client.cookies.get(CSRF_COOKIE)

    invalid_csrf = client.post(
        "/api/v1/auth/refresh",
        headers={"X-CSRF-Token": "wrong", "Origin": ORIGIN},
    )
    assert invalid_csrf.status_code == 403
    invalid_origin = client.post(
        "/api/v1/auth/refresh",
        headers={"X-CSRF-Token": csrf_token, "Origin": "https://attacker.example"},
    )
    assert invalid_origin.status_code == 403

    async def expire_session() -> None:
        session_id = UUID(refresh_cookie.partition(".")[0])
        async with sessions() as session:
            refresh_session = await session.get(RefreshSessionORM, session_id)
            refresh_session.expires_at = datetime.now(UTC) - timedelta(seconds=1)
            await session.commit()

    asyncio.run(expire_session())
    expired = client.post(
        "/api/v1/auth/refresh",
        headers={"X-CSRF-Token": csrf_token, "Origin": ORIGIN},
    )
    assert expired.status_code == 401


def test_logout_revokes_refresh_and_is_idempotent(auth_client) -> None:
    client, _ = auth_client
    client.post("/api/v1/auth/register", json=USER_BODY)
    refresh_cookie = client.cookies.get(REFRESH_COOKIE)
    csrf_token = client.cookies.get(CSRF_COOKIE)

    response = client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": csrf_token})
    assert response.status_code == 204
    assert not client.cookies.get(REFRESH_COOKIE)

    refresh_after_logout = client.post(
        "/api/v1/auth/refresh",
        headers={
            "X-CSRF-Token": csrf_token,
            "Cookie": f"{REFRESH_COOKIE}={refresh_cookie}; {CSRF_COOKIE}={csrf_token}",
        },
    )
    assert refresh_after_logout.status_code == 401

    repeated_logout = client.post("/api/v1/auth/logout")
    assert repeated_logout.status_code == 204


def test_cors_preflight_allows_configured_frontend_and_rejects_other_origins(auth_client) -> None:
    client, _ = auth_client
    preflight = client.options(
        "/api/v1/auth/refresh",
        headers={
            "Origin": ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,x-csrf-token",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == ORIGIN
    assert preflight.headers["access-control-allow-credentials"] == "true"
    assert "POST" in preflight.headers["access-control-allow-methods"]
    assert "x-csrf-token" in preflight.headers["access-control-allow-headers"].lower()

    allowed = client.get("/api/v1/health", headers={"Origin": ORIGIN})
    assert allowed.headers["access-control-allow-origin"] == ORIGIN
    assert allowed.headers["access-control-allow-credentials"] == "true"

    foreign = client.options(
        "/api/v1/auth/refresh",
        headers={
            "Origin": "https://attacker.example",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "x-csrf-token",
        },
    )
    assert "access-control-allow-origin" not in foreign.headers


def test_cors_headers_cover_authentication_flow(auth_client) -> None:
    client, _ = auth_client
    register = client.post("/api/v1/auth/register", json=USER_BODY)
    assert register.status_code == 201
    assert register.headers["access-control-allow-origin"] == ORIGIN
    access_token = register.json()["access_token"]
    csrf_token = client.get("/api/v1/auth/csrf").json()["csrf_token"]
    current_user = client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {access_token}"}
    )
    assert current_user.status_code == 200
    assert current_user.headers["access-control-allow-origin"] == ORIGIN
    refreshed = client.post("/api/v1/auth/refresh", headers={"X-CSRF-Token": csrf_token})
    assert refreshed.status_code == 200
    assert refreshed.headers["access-control-allow-origin"] == ORIGIN
    csrf_token = client.cookies.get(CSRF_COOKIE)
    logged_out = client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": csrf_token})
    assert logged_out.status_code == 204
    assert logged_out.headers["access-control-allow-origin"] == ORIGIN
