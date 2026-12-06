from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select

from app.db.models import AssignmentORM, GiftStatusORM, UserORM
from app.modules.common import Db, current_user, membership

router = APIRouter(tags=["Gift status"])
UserDep = Annotated[UserORM, Depends(current_user)]


async def own_assignment(group_id, user, db):
    assignment = await db.scalar(
        select(AssignmentORM).where(
            AssignmentORM.group_id == group_id, AssignmentORM.giver_user_id == user.id
        )
    )
    if assignment is None:
        raise HTTPException(404, "NOT_FOUND")
    return assignment


@router.get("/groups/{group_id}/gift/status")
async def get_status(group_id: UUID, user: UserDep, db: Db):
    await membership(db, group_id, user.id)
    outgoing = await own_assignment(group_id, user, db)
    incoming = await db.scalar(
        select(AssignmentORM).where(
            AssignmentORM.group_id == group_id, AssignmentORM.receiver_user_id == user.id
        )
    )
    outgoing_status = await db.scalar(
        select(GiftStatusORM.status).where(GiftStatusORM.assignment_id == outgoing.id)
    )
    incoming_status = (
        await db.scalar(
            select(GiftStatusORM.status).where(GiftStatusORM.assignment_id == incoming.id)
        )
        if incoming is not None
        else None
    )
    return {"status": outgoing_status or "pending", "received_status": incoming_status or "pending"}


async def set_status(group_id, user, db, status, side):
    await membership(db, group_id, user.id)
    column = AssignmentORM.giver_user_id if side == "giver" else AssignmentORM.receiver_user_id
    assignment = await db.scalar(
        select(AssignmentORM).where(AssignmentORM.group_id == group_id, column == user.id)
    )
    if assignment is None:
        raise HTTPException(404, "NOT_FOUND")
    current = await db.scalar(
        select(GiftStatusORM).where(GiftStatusORM.assignment_id == assignment.id)
    )
    if current is None:
        current = GiftStatusORM(assignment_id=assignment.id, status=status)
        db.add(current)
    elif status == "received" or current.status == "pending":
        current.status = status
    await db.commit()
    return {"status": current.status}


@router.post("/groups/{group_id}/gift/purchased")
async def mark_purchased(group_id: UUID, user: UserDep, db: Db):
    return await set_status(group_id, user, db, "purchased", "giver")


@router.post("/groups/{group_id}/gift/received")
async def mark_received(group_id: UUID, user: UserDep, db: Db):
    return await set_status(group_id, user, db, "received", "receiver")


@router.get("/groups/{group_id}/progress")
async def progress(group_id: UUID, user: UserDep, db: Db):
    member = await membership(db, group_id, user.id)
    if member.role != "owner":
        raise HTTPException(403, "FORBIDDEN")
    count = (
        await db.scalar(
            select(func.count())
            .select_from(AssignmentORM)
            .where(AssignmentORM.group_id == group_id)
        )
        or 0
    )
    purchased = (
        await db.scalar(
            select(func.count())
            .select_from(GiftStatusORM)
            .join(AssignmentORM, AssignmentORM.id == GiftStatusORM.assignment_id)
            .where(
                AssignmentORM.group_id == group_id,
                GiftStatusORM.status.in_(["purchased", "received"]),
            )
        )
        or 0
    )
    received = (
        await db.scalar(
            select(func.count())
            .select_from(GiftStatusORM)
            .join(AssignmentORM, AssignmentORM.id == GiftStatusORM.assignment_id)
            .where(AssignmentORM.group_id == group_id, GiftStatusORM.status == "received")
        )
        or 0
    )
    return {"member_count": count, "purchased_count": purchased, "received_count": received}
