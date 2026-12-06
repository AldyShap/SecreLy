import random
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select

from app.db.models import (
    AssignmentORM,
    ConversationORM,
    DrawORM,
    DrawParticipantORM,
    ExclusionORM,
    GiftStatusORM,
    GroupMemberORM,
    GroupORM,
    UserORM,
    WishlistItemORM,
)
from app.modules.common import Db, current_user, membership

router = APIRouter(prefix="/groups/{group_id}/draw", tags=["Draw"])
UserDep = Annotated[UserORM, Depends(current_user)]


def make_matching(users: list[UUID], excluded: set[tuple[UUID, UUID]], budget: int = 100_000):
    allowed = {
        giver: [
            receiver
            for receiver in users
            if receiver != giver and (giver, receiver) not in excluded
        ]
        for giver in users
    }
    nodes = 0
    result: dict[UUID, UUID] = {}
    remaining = set(users)

    def search(todo: set[UUID]) -> bool:
        nonlocal nodes
        nodes += 1
        if nodes > budget:
            raise HTTPException(503, "DRAW_SEARCH_LIMIT")
        if not todo:
            return True
        giver = min(
            todo,
            key=lambda candidate: sum(receiver in remaining for receiver in allowed[candidate]),
        )
        choices = [receiver for receiver in allowed[giver] if receiver in remaining]
        random.SystemRandom().shuffle(choices)
        for receiver in choices:
            result[giver] = receiver
            remaining.remove(receiver)
            if search(todo - {giver}):
                return True
            remaining.add(receiver)
            result.pop(giver)
        return False

    if not search(set(users)):
        raise HTTPException(422, "DRAW_NOT_POSSIBLE")
    return result


@router.post("", status_code=201)
async def run_draw(group_id: UUID, user: UserDep, db: Db):
    member = await membership(db, group_id, user.id)
    if member.role != "owner":
        raise HTTPException(403, "FORBIDDEN")
    group = await db.scalar(select(GroupORM).where(GroupORM.id == group_id).with_for_update())
    if group.status != "open" or await db.scalar(
        select(DrawORM.id).where(DrawORM.group_id == group_id)
    ):
        raise HTTPException(409, "DRAW_ALREADY_EXISTS")
    users = list(
        (
            await db.scalars(
                select(GroupMemberORM.user_id)
                .where(GroupMemberORM.group_id == group_id)
                .order_by(GroupMemberORM.user_id)
            )
        ).all()
    )
    if len(users) < 3:
        raise HTTPException(409, "GROUP_NOT_READY")
    excluded_rows = (
        await db.execute(
            select(ExclusionORM.giver_user_id, ExclusionORM.receiver_user_id).where(
                ExclusionORM.group_id == group_id
            )
        )
    ).all()
    pairs = make_matching(users, set(excluded_rows))
    draw = DrawORM(group_id=group_id)
    db.add(draw)
    await db.flush()
    db.add_all(
        [
            DrawParticipantORM(draw_id=draw.id, group_id=group_id, user_id=participant)
            for participant in users
        ]
    )
    await db.flush()
    for giver, receiver in pairs.items():
        assignment = AssignmentORM(
            draw_id=draw.id, group_id=group_id, giver_user_id=giver, receiver_user_id=receiver
        )
        db.add(assignment)
        await db.flush()
        db.add(ConversationORM(assignment_id=assignment.id))
        db.add(GiftStatusORM(assignment_id=assignment.id, status="pending"))
    group.status = "drawn"
    await db.commit()
    return {"status": "drawn", "drawn_at": draw.drawn_at}


@router.get("/status")
async def draw_status(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    draw = await db.scalar(select(DrawORM).where(DrawORM.group_id == group_id))
    return {"status": "drawn" if draw else "open", "drawn_at": draw.drawn_at if draw else None}


@router.get("/my-assignment")
async def my_assignment(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    assignment = await db.scalar(
        select(AssignmentORM).where(
            AssignmentORM.group_id == group_id, AssignmentORM.giver_user_id == user.id
        )
    )
    if assignment is None:
        raise HTTPException(404, "NOT_FOUND")
    receiver = await db.get(UserORM, assignment.receiver_user_id)
    items = (
        await db.scalars(
            select(WishlistItemORM).where(
                WishlistItemORM.group_id == group_id,
                WishlistItemORM.user_id == assignment.receiver_user_id,
            )
        )
    ).all()
    return {
        "group_id": group_id,
        "receiver": {"id": receiver.id, "display_name": receiver.display_name},
        "wishlist": [
            {
                "kind": item.kind,
                "title": item.title,
                "description": item.description,
                "url": item.url,
                "category": item.category,
                "priority": item.priority,
                "size": item.size,
            }
            for item in items
        ],
    }
