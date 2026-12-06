from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import and_, or_, select

from app.db.models import AssignmentORM, ConversationORM, MessageORM, UserORM
from app.modules.common import Db, current_user

router = APIRouter(prefix="/conversations", tags=["Anonymous chat"])
UserDep = Annotated[UserORM, Depends(current_user)]


class MessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


async def accessible(conversation_id: UUID, user: UserORM, db):
    row = await db.execute(
        select(ConversationORM, AssignmentORM)
        .join(AssignmentORM, AssignmentORM.id == ConversationORM.assignment_id)
        .where(ConversationORM.id == conversation_id)
    )
    pair = row.first()
    if pair is None or user.id not in (pair[1].giver_user_id, pair[1].receiver_user_id):
        raise HTTPException(404, "NOT_FOUND")
    return pair[0]


@router.get("")
async def conversations(user: UserDep, db: Db):
    rows = (
        await db.execute(
            select(ConversationORM, AssignmentORM)
            .join(AssignmentORM, AssignmentORM.id == ConversationORM.assignment_id)
            .where(
                (AssignmentORM.giver_user_id == user.id)
                | (AssignmentORM.receiver_user_id == user.id)
            )
        )
    ).all()
    return {
        "items": [
            {
                "id": conversation.id,
                "group_id": assignment.group_id,
                "role": "giver" if assignment.giver_user_id == user.id else "receiver",
            }
            for conversation, assignment in rows
        ]
    }


@router.post("/{conversation_id}/messages", status_code=201)
async def send_message(conversation_id: UUID, body: MessageCreate, user: UserDep, db: Db):
    conversation = await accessible(conversation_id, user, db)
    message = MessageORM(
        conversation_id=conversation.id,
        sender_user_id=user.id,
        body=body.body.strip(),
        created_at=datetime.now(UTC),
    )
    if not message.body:
        raise HTTPException(422, "EMPTY_MESSAGE")
    db.add(message)
    await db.commit()
    return {
        "id": message.id,
        "body": message.body,
        "sender": "me",
        "created_at": message.created_at,
    }


@router.get("/{conversation_id}/messages")
async def message_history(
    conversation_id: UUID,
    user: UserDep,
    db: Db,
    before: UUID | None = None,
    limit: int = Query(default=50, ge=1, le=100),
):
    conversation = await accessible(conversation_id, user, db)
    query = select(MessageORM).where(MessageORM.conversation_id == conversation.id)
    if before:
        cursor = await db.get(MessageORM, before)
        if cursor is None or cursor.conversation_id != conversation.id:
            raise HTTPException(404, "NOT_FOUND")
        query = query.where(
            or_(
                MessageORM.created_at < cursor.created_at,
                and_(MessageORM.created_at == cursor.created_at, MessageORM.id < cursor.id),
            )
        )
    statement = query.order_by(MessageORM.created_at.desc(), MessageORM.id.desc()).limit(limit + 1)
    rows = (await db.scalars(statement)).all()
    has_more = len(rows) > limit
    rows = list(reversed(rows[:limit]))
    return {
        "items": [
            {
                "id": row.id,
                "body": row.body,
                "sender": "me" if row.sender_user_id == user.id else "secret_santa",
                "created_at": row.created_at,
            }
            for row in rows
        ],
        "next_cursor": rows[0].id if has_more and rows else None,
    }
