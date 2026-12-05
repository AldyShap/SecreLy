from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import AnyHttpUrl, BaseModel, Field, field_validator
from sqlalchemy import delete, select

from app.db.models import (
    ExclusionORM,
    GroupMemberORM,
    GroupORM,
    UserORM,
    WishlistItemORM,
)
from app.modules.common import Db, current_user, membership

router = APIRouter(tags=["Wishlist"])
UserDep = Annotated[UserORM, Depends(current_user)]


class WishlistCreate(BaseModel):
    kind: Literal["want", "avoid"] = "want"
    title: str = Field(min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    url: AnyHttpUrl | None = None
    category: str | None = Field(default=None, max_length=80)
    priority: int | None = Field(default=None, ge=1, le=5)
    size: str | None = Field(default=None, max_length=120)

    @field_validator("title")
    @classmethod
    def nonblank_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Wishlist title cannot be blank")
        return value


class WishlistPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    url: AnyHttpUrl | None = None
    category: str | None = Field(default=None, max_length=80)
    priority: int | None = Field(default=None, ge=1, le=5)
    size: str | None = Field(default=None, max_length=120)

    @field_validator("title")
    @classmethod
    def nonblank_title(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Wishlist title cannot be blank")
        return value


class ExclusionBody(BaseModel):
    receiver_user_ids: list[UUID] = Field(max_length=49)


def item_dict(item):
    return {
        "id": item.id,
        "kind": item.kind,
        "title": item.title,
        "description": item.description,
        "url": item.url,
        "category": item.category,
        "priority": item.priority,
        "size": item.size,
    }


@router.get("/groups/{group_id}/wishlist")
async def get_wishlist(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    own_items = (
        await db.scalars(
            select(WishlistItemORM)
            .where(WishlistItemORM.group_id == group_id, WishlistItemORM.user_id == user.id)
            .order_by(WishlistItemORM.created_at)
        )
    ).all()
    return {"items": [item_dict(item) for item in own_items]}


@router.post("/groups/{group_id}/wishlist", status_code=201)
async def add_item(group_id: UUID, body: WishlistCreate, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    group = await db.get(GroupORM, group_id)
    if group.status != "open":
        raise HTTPException(409, "GROUP_LOCKED")
    values = body.model_dump()
    values["url"] = str(body.url) if body.url else None
    item = WishlistItemORM(group_id=group_id, user_id=user.id, **values)
    db.add(item)
    await db.commit()
    return item_dict(item)


async def owned_item(item_id, user, db):
    item = await db.get(WishlistItemORM, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(404, "NOT_FOUND")
    group = await db.get(GroupORM, item.group_id)
    if group.status != "open":
        raise HTTPException(409, "GROUP_LOCKED")
    return item


@router.patch("/wishlist/{item_id}")
async def update_item(item_id: UUID, body: WishlistPatch, user: UserDep, db: Db):
    item = await owned_item(item_id, user, db)
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(item, key, str(value) if key == "url" and value else value)
    await db.commit()
    return item_dict(item)


@router.delete("/wishlist/{item_id}", status_code=204)
async def delete_item(item_id: UUID, user: UserDep, db: Db):
    item = await owned_item(item_id, user, db)
    await db.delete(item)
    await db.commit()


@router.get("/groups/{group_id}/exclusions")
async def get_exclusions(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    rows = (
        await db.scalars(
            select(ExclusionORM).where(
                ExclusionORM.group_id == group_id, ExclusionORM.giver_user_id == user.id
            )
        )
    ).all()
    return {"receiver_user_ids": [row.receiver_user_id for row in rows]}


@router.put("/groups/{group_id}/exclusions")
async def set_exclusions(group_id: UUID, body: ExclusionBody, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    group = await db.scalar(select(GroupORM).where(GroupORM.id == group_id).with_for_update())
    if group.status != "open":
        raise HTTPException(409, "GROUP_LOCKED")
    targets = set(body.receiver_user_ids)
    if user.id in targets:
        raise HTTPException(422, "SELF_EXCLUSION")
    members = set(
        (
            await db.scalars(
                select(GroupMemberORM.user_id).where(GroupMemberORM.group_id == group_id)
            )
        ).all()
    )
    if not targets <= members:
        raise HTTPException(422, "INVALID_EXCLUSION")
    await db.execute(
        delete(ExclusionORM).where(
            ExclusionORM.group_id == group_id, ExclusionORM.giver_user_id == user.id
        )
    )
    db.add_all(
        [
            ExclusionORM(group_id=group_id, giver_user_id=user.id, receiver_user_id=target)
            for target in targets
        ]
    )
    await db.commit()
    return {"count": len(targets)}
