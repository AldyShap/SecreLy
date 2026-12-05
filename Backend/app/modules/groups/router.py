import hashlib
import secrets
from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func, select

from app.db.models import GroupMemberORM, GroupORM, InvitationORM, UserORM
from app.modules.common import Db, current_user, membership

router = APIRouter(prefix="/groups", tags=["Groups"])
UserDep = Annotated[UserORM, Depends(current_user)]


class GroupCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=2000)
    exchange_at: datetime | None = None
    reveal_at: datetime | None = None

    @field_validator("exchange_at", "reveal_at")
    @classmethod
    def require_timezone(cls, value: datetime | None) -> datetime | None:
        if value is not None:
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError("Datetime values must include a timezone")
            return value.astimezone(UTC)
        return value

    @field_validator("name")
    @classmethod
    def nonblank_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Group name cannot be blank")
        return value


class GroupPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=2000)
    exchange_at: datetime | None = None
    reveal_at: datetime | None = None

    @field_validator("exchange_at", "reveal_at")
    @classmethod
    def require_timezone(cls, value: datetime | None) -> datetime | None:
        if value is not None:
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError("Datetime values must include a timezone")
            return value.astimezone(UTC)
        return value

    @field_validator("name")
    @classmethod
    def nonblank_name(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Group name cannot be blank")
        return value


class InviteCreate(BaseModel):
    expires_at: datetime | None = None
    max_uses: int | None = Field(default=None, ge=1, le=1000)

    @field_validator("expires_at")
    @classmethod
    def require_timezone(cls, value: datetime | None) -> datetime | None:
        if value is not None:
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError("Datetime values must include a timezone")
            return value.astimezone(UTC)
        return value


class JoinBody(BaseModel):
    token: str = Field(min_length=10, max_length=120)


def group_dict(group: GroupORM, role: str, count: int) -> dict:
    return {
        "id": group.id,
        "name": group.name,
        "description": group.description,
        "status": group.status,
        "exchange_at": group.exchange_at,
        "reveal_at": group.reveal_at,
        "my_role": role,
        "member_count": count,
    }


async def group_view(db, group, role):
    count = await db.scalar(
        select(func.count()).select_from(GroupMemberORM).where(GroupMemberORM.group_id == group.id)
    )
    return group_dict(group, role, count or 0)


@router.post("", status_code=201)
async def create_group(body: GroupCreate, user: UserDep, db: Db):
    group = GroupORM(
        name=body.name.strip(),
        description=body.description,
        exchange_at=body.exchange_at,
        reveal_at=body.reveal_at,
        created_by=user.id,
    )
    db.add(group)
    await db.flush()
    db.add(GroupMemberORM(group_id=group.id, user_id=user.id, role="owner"))
    await db.commit()
    return await group_view(db, group, "owner")


@router.get("")
async def list_groups(user: UserDep, db: Db):
    rows = (
        await db.execute(
            select(GroupORM, GroupMemberORM.role)
            .join(GroupMemberORM)
            .where(GroupMemberORM.user_id == user.id)
        )
    ).all()
    return {"items": [await group_view(db, group, role) for group, role in rows]}


@router.get("/{group_id}")
async def get_group(group_id: UUID, user: UserDep, db: Db):
    member = await membership(db, group_id, user.id)
    group = await db.get(GroupORM, group_id)
    return await group_view(db, group, member.role)


@router.patch("/{group_id}")
async def update_group(group_id: UUID, body: GroupPatch, user: UserDep, db: Db):
    member = await membership(db, group_id, user.id)
    if member.role != "owner":
        raise HTTPException(403, "FORBIDDEN")
    group = await db.scalar(select(GroupORM).where(GroupORM.id == group_id).with_for_update())
    if group.status != "open":
        raise HTTPException(409, "GROUP_LOCKED")
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(group, key, value.strip() if key == "name" and value else value)
    await db.commit()
    return await group_view(db, group, "owner")


@router.post("/{group_id}/invite", status_code=201)
async def create_invite(group_id: UUID, body: InviteCreate, user: UserDep, db: Db):
    member = await membership(db, group_id, user.id)
    if member.role != "owner":
        raise HTTPException(403, "FORBIDDEN")
    secret = secrets.token_urlsafe(32)
    invite = InvitationORM(
        group_id=group_id,
        token_hash=hashlib.sha256(secret.encode()).hexdigest(),
        created_by=user.id,
        expires_at=body.expires_at,
        max_uses=body.max_uses,
    )
    db.add(invite)
    await db.commit()
    return {"token": secret, "expires_at": invite.expires_at, "max_uses": invite.max_uses}


@router.post("/{group_id}/join")
async def join_group(group_id: UUID, body: JoinBody, user: UserDep, db: Db):
    group = await db.scalar(select(GroupORM).where(GroupORM.id == group_id).with_for_update())
    if group is None:
        raise HTTPException(404, "NOT_FOUND")
    existing = await db.scalar(
        select(GroupMemberORM).where(
            GroupMemberORM.group_id == group_id, GroupMemberORM.user_id == user.id
        )
    )
    if existing:
        return await group_view(db, group, existing.role)
    invite = await db.scalar(
        select(InvitationORM)
        .where(
            InvitationORM.group_id == group_id,
            InvitationORM.token_hash == hashlib.sha256(body.token.encode()).hexdigest(),
        )
        .with_for_update()
    )
    expires_at = invite.expires_at if invite is not None else None
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    if (
        group.status != "open"
        or invite is None
        or (expires_at and expires_at <= datetime.now(UTC))
        or (invite.max_uses is not None and invite.use_count >= invite.max_uses)
    ):
        raise HTTPException(404, "NOT_FOUND")
    count = await db.scalar(
        select(func.count()).select_from(GroupMemberORM).where(GroupMemberORM.group_id == group_id)
    )
    if count >= 50:
        raise HTTPException(409, "GROUP_SIZE_LIMIT")
    db.add(GroupMemberORM(group_id=group_id, user_id=user.id, role="member"))
    invite.use_count += 1
    await db.commit()
    return await group_view(db, group, "member")


@router.get("/{group_id}/members")
async def list_members(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    rows = (
        await db.execute(
            select(GroupMemberORM, UserORM.display_name)
            .join(UserORM, UserORM.id == GroupMemberORM.user_id)
            .where(GroupMemberORM.group_id == group_id)
        )
    ).all()
    return {
        "items": [
            {"user_id": member.user_id, "display_name": name, "joined_at": member.joined_at}
            for member, name in rows
        ]
    }
