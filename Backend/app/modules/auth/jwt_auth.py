import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from urllib.parse import urlsplit
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt.exceptions import InvalidTokenError
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.models import RefreshSessionORM, UserORM
from app.db.schemas import AuthResponse, UserLogin, UserPublic, UserRegister
from app.db.session import get_db
from app.modules.auth import utils as auth_utils

router = APIRouter(prefix="/auth", tags=["Authentication"])
http_bearer = HTTPBearer(auto_error=False)

SessionDep = Annotated[AsyncSession, Depends(get_db)]
REFRESH_COOKIE = "secretly_refresh"
CSRF_COOKIE = "secretly_csrf"
CSRF_HEADER = "X-CSRF-Token"


def _hash_secret(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _cookie_secure() -> bool:
    if settings.auth_cookie_secure is not None:
        return settings.auth_cookie_secure
    return settings.environment.lower() not in {"development", "test"}


def _set_auth_cookies(response: Response, refresh_token: str, csrf_token: str) -> None:
    max_age = settings.refresh_token_ttl_days * 24 * 60 * 60
    common = {
        "max_age": max_age,
        "path": "/api/v1/auth",
        "secure": _cookie_secure(),
        "samesite": "lax",
    }
    response.set_cookie(REFRESH_COOKIE, refresh_token, httponly=True, **common)
    response.set_cookie(
        CSRF_COOKIE,
        csrf_token,
        httponly=False,
        samesite="strict",
        **{key: value for key, value in common.items() if key != "samesite"},
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(
        REFRESH_COOKIE,
        path="/api/v1/auth",
        secure=_cookie_secure(),
        httponly=True,
        samesite="lax",
    )
    response.delete_cookie(
        CSRF_COOKIE,
        path="/api/v1/auth",
        secure=_cookie_secure(),
        httponly=False,
        samesite="strict",
    )


def _new_session_credentials(session_id: UUID) -> tuple[str, str]:
    refresh_secret = secrets.token_urlsafe(48)
    csrf_token = secrets.token_urlsafe(32)
    return f"{session_id}.{refresh_secret}", csrf_token


async def _create_session(db: AsyncSession, user: UserORM) -> tuple[RefreshSessionORM, str, str]:
    session_id = uuid4()
    refresh_cookie, csrf_token = _new_session_credentials(session_id)
    session = RefreshSessionORM(
        id=session_id,
        user_id=user.id,
        token_hash=_hash_secret(refresh_cookie.partition(".")[2]),
        csrf_token_hash=_hash_secret(csrf_token),
        expires_at=datetime.now(UTC) + timedelta(days=settings.refresh_token_ttl_days),
    )
    db.add(session)
    await db.flush()
    return session, refresh_cookie, csrf_token


def _make_access_token(user: UserORM) -> str:
    return auth_utils.encode_jwt({"sub": str(user.id)})


def _auth_response(user: UserORM) -> AuthResponse:
    return AuthResponse(
        user=UserPublic.model_validate(user),
        access_token=_make_access_token(user),
        expires_in=settings.auth_jwt.access_token_expire_minutes * 60,
    )


def _parse_refresh_cookie(value: str | None) -> tuple[UUID, str] | None:
    if not value:
        return None
    session_id, separator, secret = value.partition(".")
    if not separator or not secret:
        return None
    try:
        return UUID(session_id), secret
    except ValueError:
        return None


def _request_origin(request: Request) -> str | None:
    origin = request.headers.get("origin")
    if not origin:
        return None
    parsed = urlsplit(origin)
    if not parsed.scheme or not parsed.netloc:
        return None
    normalized_origin = f"{parsed.scheme}://{parsed.netloc}"
    referer = request.headers.get("referer")
    if referer:
        referer_parts = urlsplit(referer)
        referer_origin = f"{referer_parts.scheme}://{referer_parts.netloc}"
        if referer_origin != normalized_origin:
            return None
    return normalized_origin


def _require_trusted_origin(request: Request) -> None:
    if _request_origin(request) not in settings.cors_origins:
        raise HTTPException(status_code=403, detail="CSRF_INVALID")


def _require_matching_csrf(request: Request) -> str:
    cookie_token = request.cookies.get(CSRF_COOKIE)
    header_token = request.headers.get(CSRF_HEADER)
    if not cookie_token or not header_token or not hmac.compare_digest(cookie_token, header_token):
        raise HTTPException(status_code=403, detail="CSRF_INVALID")
    return cookie_token


def _unauthorized() -> HTTPException:
    return HTTPException(status_code=401, detail="SESSION_INVALID")


def _as_utc(value: datetime) -> datetime:
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    body: UserRegister,
    response: Response,
    db: SessionDep,
) -> AuthResponse:
    email = str(body.email).strip().lower()
    existing = await db.scalar(select(UserORM.id).where(func.lower(UserORM.email) == email))
    if existing:
        raise HTTPException(status_code=409, detail="EMAIL_EXISTS")

    user = UserORM(
        email=email,
        password_hash=auth_utils.hash_password(body.password.get_secret_value()),
        display_name=body.display_name.strip(),
    )
    db.add(user)
    try:
        await db.flush()
        _, refresh_cookie, csrf_token = await _create_session(db, user)
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(status_code=409, detail="EMAIL_EXISTS") from exc

    _set_auth_cookies(response, refresh_cookie, csrf_token)
    return _auth_response(user)


@router.post("/login", response_model=AuthResponse)
async def login(body: UserLogin, response: Response, db: SessionDep) -> AuthResponse:
    email = str(body.email).strip().lower()
    user = await db.scalar(select(UserORM).where(func.lower(UserORM.email) == email))
    valid = (
        user is not None
        and user.is_active
        and auth_utils.validate_password(body.password.get_secret_value(), user.password_hash)
    )
    if not valid:
        raise HTTPException(status_code=401, detail="INVALID_CREDENTIALS")

    _, refresh_cookie, csrf_token = await _create_session(db, user)
    await db.commit()
    _set_auth_cookies(response, refresh_cookie, csrf_token)
    return _auth_response(user)


@router.get("/csrf")
async def csrf_bootstrap(request: Request, db: SessionDep) -> dict[str, str]:
    parsed = _parse_refresh_cookie(request.cookies.get(REFRESH_COOKIE))
    csrf_token = request.cookies.get(CSRF_COOKIE)
    if parsed is None or not csrf_token:
        raise _unauthorized()
    session_id, _ = parsed
    session = await db.get(RefreshSessionORM, session_id)
    now = datetime.now(UTC)
    if (
        session is None
        or session.revoked_at is not None
        or _as_utc(session.expires_at) <= now
        or not hmac.compare_digest(session.csrf_token_hash, _hash_secret(csrf_token))
    ):
        raise _unauthorized()
    return {"csrf_token": csrf_token}


def get_current_token_payload(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(http_bearer)] = None,
) -> dict:
    token = (
        credentials
        if isinstance(credentials, str)
        else (credentials.credentials if credentials is not None else None)
    )
    if token is None:
        raise HTTPException(status_code=401, detail="UNAUTHENTICATED")
    try:
        payload = auth_utils.decode_jwt(token)
    except InvalidTokenError:
        raise HTTPException(status_code=401, detail="UNAUTHENTICATED") from None
    if payload.get("token_use") != "access":
        raise HTTPException(status_code=401, detail="UNAUTHENTICATED")
    return payload


AccessPayloadDep = Annotated[dict, Depends(get_current_token_payload)]


@router.post("/refresh", response_model=AuthResponse)
async def refresh(request: Request, response: Response, db: SessionDep) -> AuthResponse:
    _require_trusted_origin(request)
    csrf_token = _require_matching_csrf(request)
    parsed = _parse_refresh_cookie(request.cookies.get(REFRESH_COOKIE))
    if parsed is None:
        raise _unauthorized()
    session_id, refresh_secret = parsed
    session = await db.scalar(
        select(RefreshSessionORM).where(RefreshSessionORM.id == session_id).with_for_update()
    )
    if session is None:
        raise _unauthorized()

    now = datetime.now(UTC)
    if session.revoked_at is not None or _as_utc(session.expires_at) <= now:
        raise _unauthorized()

    if not hmac.compare_digest(session.token_hash, _hash_secret(refresh_secret)):
        session.revoked_at = now
        session.revoke_reason = "reuse"
        await db.commit()
        raise _unauthorized()

    if not hmac.compare_digest(session.csrf_token_hash, _hash_secret(csrf_token)):
        raise HTTPException(status_code=403, detail="CSRF_INVALID")

    user = await db.get(UserORM, session.user_id)
    if user is None or not user.is_active:
        session.revoked_at = now
        session.revoke_reason = "account_disabled"
        await db.commit()
        raise _unauthorized()

    refresh_cookie, new_csrf_token = _new_session_credentials(session.id)
    session.token_hash = _hash_secret(refresh_cookie.partition(".")[2])
    session.csrf_token_hash = _hash_secret(new_csrf_token)
    session.rotated_at = now
    session.last_used_at = now
    session.expires_at = now + timedelta(days=settings.refresh_token_ttl_days)
    await db.commit()

    _set_auth_cookies(response, refresh_cookie, new_csrf_token)
    return _auth_response(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(request: Request, response: Response, db: SessionDep) -> Response:
    refresh_cookie = request.cookies.get(REFRESH_COOKIE)
    if refresh_cookie:
        _require_trusted_origin(request)
        csrf_token = _require_matching_csrf(request)
        parsed = _parse_refresh_cookie(refresh_cookie)
        if parsed is not None:
            session_id, refresh_secret = parsed
            session = await db.scalar(
                select(RefreshSessionORM)
                .where(RefreshSessionORM.id == session_id)
                .with_for_update()
            )
            if (
                session is not None
                and session.revoked_at is None
                and hmac.compare_digest(session.token_hash, _hash_secret(refresh_secret))
                and hmac.compare_digest(session.csrf_token_hash, _hash_secret(csrf_token))
            ):
                session.revoked_at = datetime.now(UTC)
                session.revoke_reason = "logout"
                await db.commit()
    _clear_auth_cookies(response)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.get("/me", response_model=UserPublic)
async def me(payload: AccessPayloadDep, db: SessionDep) -> UserORM:
    try:
        user_id = UUID(payload["sub"])
    except (KeyError, ValueError):
        raise HTTPException(status_code=401, detail="UNAUTHENTICATED") from None

    user = await db.scalar(
        select(UserORM).where(UserORM.id == user_id, UserORM.is_active.is_(True))
    )
    if user is None:
        raise HTTPException(status_code=401, detail="UNAUTHENTICATED")
    return user
