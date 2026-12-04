import pytest
from pydantic import ValidationError

from app.core.config import Settings


def test_settings_accept_valid_environment_values() -> None:
    settings = Settings(
        _env_file=None,
        jwt_secret_key="a-secure-test-secret-that-is-long-enough",
        database_url="postgresql+asyncpg://user:pass@localhost/db",
        cors_origins=["http://localhost:5173"],
    )

    assert settings.access_token_ttl_minutes == 15
    assert settings.cors_origins == ["http://localhost:5173"]


@pytest.mark.parametrize(
    "values",
    [
        {"jwt_secret_key": "short"},
        {
            "jwt_secret_key": "a-secure-test-secret-that-is-long-enough",
            "database_url": "postgresql://user:pass@localhost/db",
        },
    ],
)
def test_settings_reject_unsafe_values(values: dict[str, str]) -> None:
    with pytest.raises(ValidationError):
        Settings(_env_file=None, **values)
