import base64
import binascii
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core.config import settings

_password_hasher = PasswordHasher()


def _jwt_key(encoded_key: str | None, path) -> str:
    if encoded_key is None:
        return path.read_text(encoding="utf-8")
    try:
        return base64.b64decode(encoded_key, validate=True).decode("utf-8")
    except (binascii.Error, UnicodeDecodeError) as exc:
        raise ValueError("JWT key environment value must be valid base64-encoded PEM") from exc


def encode_jwt(
    payload: dict[str, Any],
    private_key: str | None = None,
    algorithm: str | None = None,
    expire_minutes: int | None = None,
    expire_timedelta: timedelta | None = None,
) -> str:
    now = datetime.now(UTC)
    lifetime = (
        expire_timedelta
        if expire_timedelta is not None
        else timedelta(
            minutes=(
                settings.auth_jwt.access_token_expire_minutes
                if expire_minutes is None
                else expire_minutes
            )
        )
    )
    claims = {
        **payload,
        "iat": now,
        "exp": now + lifetime,
        "jti": str(uuid4()),
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "token_use": "access",
    }
    configured_key = settings.auth_jwt.private_key_b64
    signing_key = private_key or _jwt_key(
        configured_key.get_secret_value() if configured_key is not None else None,
        settings.auth_jwt.private_key_path,
    )
    signing_algorithm = algorithm or settings.auth_jwt.algorithm
    return jwt.encode(claims, signing_key, algorithm=signing_algorithm)


def decode_jwt(
    encoded_token: str | bytes,
    public_key: str | None = None,
    algorithm: str | None = None,
) -> dict[str, Any]:
    configured_key = settings.auth_jwt.public_key_b64
    verification_key = public_key or _jwt_key(
        configured_key.get_secret_value() if configured_key is not None else None,
        settings.auth_jwt.public_key_path,
    )
    verification_algorithm = algorithm or settings.auth_jwt.algorithm
    return jwt.decode(
        encoded_token,
        verification_key,
        algorithms=[verification_algorithm],
        issuer=settings.jwt_issuer,
        audience=settings.jwt_audience,
        options={"require": ["exp", "iat", "sub", "jti", "iss", "aud", "token_use"]},
    )


def hash_password(password: str) -> str:
    return _password_hasher.hash(password)


def validate_password(password: str, password_hash: str) -> bool:
    try:
        return _password_hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False
