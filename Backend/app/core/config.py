from pathlib import Path

from pydantic import BaseModel, Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL

BASE_DIR = Path(__file__).resolve().parents[2]


class AuthJWT(BaseModel):
    private_key_path: Path = BASE_DIR / "secrets" / "jwt-private.pem"
    public_key_path: Path = BASE_DIR / "secrets" / "jwt-public.pem"
    private_key_b64: SecretStr | None = None
    public_key_b64: SecretStr | None = None
    algorithm: str = "RS256"
    access_token_expire_minutes: int = Field(default=15, gt=0)


class Settings(BaseSettings):
    app_name: str = "SecretLy API"
    environment: str = "development"
    log_level: str = "INFO"
    database_url: str | None = None
    migration_database_url: str | None = None
    db_host: str = "localhost"
    db_port: int = Field(default=5432, gt=0, le=65535)
    db_user: str = "secretly"
    db_password: SecretStr = SecretStr("secretly")
    db_name: str = "secretly"
    jwt_secret_key: SecretStr | None = Field(default=None, min_length=32)
    jwt_algorithm: str = "HS256"
    jwt_issuer: str = "secretly-api"
    jwt_audience: str = "secretly-client"
    access_token_ttl_minutes: int = Field(default=15, gt=0)
    refresh_token_ttl_days: int = Field(default=30, gt=0)
    auth_cookie_secure: bool | None = None
    cors_origins: list[str] = ["http://localhost:5173"]
    auth_jwt: AuthJWT = AuthJWT()

    @field_validator("database_url")
    @classmethod
    def validate_database_url(cls, value: str | None) -> str | None:
        if value is not None and not value.startswith("postgresql+asyncpg://"):
            raise ValueError("DATABASE_URL must use the postgresql+asyncpg driver")
        return value

    @field_validator("migration_database_url")
    @classmethod
    def validate_migration_database_url(cls, value: str | None) -> str | None:
        if value is not None and not value.startswith("postgresql+asyncpg://"):
            raise ValueError("MIGRATION_DATABASE_URL must use the postgresql+asyncpg driver")
        return value

    @model_validator(mode="after")
    def set_database_url(self) -> "Settings":
        if self.database_url is None:
            database_url = URL.create(
                "postgresql+asyncpg",
                username=self.db_user,
                password=self.db_password.get_secret_value(),
                host=self.db_host,
                port=self.db_port,
                database=self.db_name,
            )
            self.database_url = database_url.render_as_string(hide_password=False)
        return self

    @property
    def ASYNC_DATABASE_URL(self) -> str:
        return self.database_url or ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_nested_delimiter="__",
        extra="ignore",
    )


settings = Settings()
