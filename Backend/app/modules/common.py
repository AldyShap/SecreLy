from typing import Annotated
from uuid import UUID

from fastapi import Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import GroupMemberORM, UserORM
from app.db.session import get_db
from app.modules.auth.jwt_auth import AccessPayloadDep

Db = Annotated[AsyncSession, Depends(get_db)]


async def current_user(payload: AccessPayloadDep, db: Db) -> UserORM:
    try:
        user_id = UUID(payload["sub"])
    except (KeyError, ValueError):
        raise HTTPException(401, "UNAUTHENTICATED") from None
    user = await db.scalar(
        select(UserORM).where(UserORM.id == user_id, UserORM.is_active.is_(True))
    )
    if user is None:
        raise HTTPException(401, "UNAUTHENTICATED")
    return user


async def membership(db: AsyncSession, group_id: UUID, user_id: UUID) -> GroupMemberORM:
    member = await db.scalar(
        select(GroupMemberORM).where(
            GroupMemberORM.group_id == group_id, GroupMemberORM.user_id == user_id
        )
    )
    if member is None:
        raise HTTPException(404, "NOT_FOUND")
    return member
