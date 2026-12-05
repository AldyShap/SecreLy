from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.core.errors import install_error_handlers
from app.db.session import engine
from app.modules.auth.jwt_auth import router as auth_router
from app.modules.chat.router import router as chat_router
from app.modules.draw.router import router as draw_router
from app.modules.gifts.router import router as gifts_router
from app.modules.groups.router import router as groups_router
from app.modules.wishlist.router import router as wishlist_router


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    yield
    await engine.dispose()


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-CSRF-Token"],
)
install_error_handlers(app)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth_router)
api_router.include_router(groups_router)
api_router.include_router(wishlist_router)
api_router.include_router(draw_router)
api_router.include_router(chat_router)
api_router.include_router(gifts_router)


@api_router.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@api_router.get("/health/ready", tags=["Health"])
async def readiness_check() -> dict[str, str]:
    try:
        async with engine.connect() as connection:
            await connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
    return {"status": "ready"}


app.include_router(api_router)
app.add_api_route("/health", health_check, methods=["GET"], include_in_schema=False)


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {"message": "SecretLy API is running"}
