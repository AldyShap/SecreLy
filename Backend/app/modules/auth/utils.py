from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core.config import settings

_password_hasher = PasswordHasher()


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
    signing_key = private_key or settings.auth_jwt.private_key_path.read_text(encoding="utf-8")
    signing_algorithm = algorithm or settings.auth_jwt.algorithm
    return jwt.encode(claims, signing_key, algorithm=signing_algorithm)


def decode_jwt(
    encoded_token: str | bytes,
    public_key: str | None = None,
    algorithm: str | None = None,
) -> dict[str, Any]:
    verification_key = public_key or settings.auth_jwt.public_key_path.read_text(encoding="utf-8")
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
