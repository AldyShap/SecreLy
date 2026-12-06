import uuid
from datetime import datetime
from typing import Annotated

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    String,
    UniqueConstraint,
    Uuid,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

UUIDPrimaryKey = Annotated[
    uuid.UUID,
    mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4),
]


class UserORM(Base):
    __tablename__ = "users"
    __table_args__ = (Index("uq_users_email_lower", func.lower(text("email")), unique=True),)

    id: Mapped[UUIDPrimaryKey]
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    display_name: Mapped[str] = mapped_column(String(80), nullable=False)
    avatar_url: Mapped[str | None] = mapped_column(String(2048))
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )


class RefreshSessionORM(Base):
    __tablename__ = "refresh_sessions"
    __table_args__ = (
        UniqueConstraint("token_hash", name="uq_refresh_sessions_token_hash"),
        CheckConstraint(
            "revoke_reason IS NULL OR revoke_reason IN ('logout', 'reuse', 'account_disabled')",
            name="ck_refresh_sessions_revoke_reason",
        ),
        Index("ix_refresh_sessions_user_active", "user_id", "revoked_at", "expires_at"),
        Index("ix_refresh_sessions_expires_at", "expires_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    csrf_token_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    rotated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    revoke_reason: Mapped[str | None] = mapped_column(String(32))
    last_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class GroupORM(Base):
    __tablename__ = "groups"
    __table_args__ = (CheckConstraint("status IN ('open', 'drawn')", name="ck_groups_status"),)
    id: Mapped[UUIDPrimaryKey]
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(String(2000))
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="open")
    exchange_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    reveal_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_by: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class GroupMemberORM(Base):
    __tablename__ = "group_members"
    __table_args__ = (
        UniqueConstraint("group_id", "user_id", name="uq_group_members_group_user"),
        Index("ix_group_members_user", "user_id"),
        Index(
            "uq_group_owner",
            "group_id",
            unique=True,
            sqlite_where=text("role = 'owner'"),
            postgresql_where=text("role = 'owner'"),
        ),
        CheckConstraint("role IN ('owner', 'member')", name="ck_group_members_role"),
    )
    id: Mapped[UUIDPrimaryKey]
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    role: Mapped[str] = mapped_column(String(16), nullable=False, default="member")
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class InvitationORM(Base):
    __tablename__ = "invitations"
    __table_args__ = (
        UniqueConstraint("token_hash"),
        Index("ix_invitations_group", "group_id"),
        CheckConstraint("use_count >= 0", name="ck_invitations_nonnegative_uses"),
        CheckConstraint("max_uses IS NULL OR max_uses > 0", name="ck_invitations_positive_limit"),
    )
    id: Mapped[UUIDPrimaryKey]
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="CASCADE"), nullable=False
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    created_by: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    max_uses: Mapped[int | None] = mapped_column(nullable=True)
    use_count: Mapped[int] = mapped_column(nullable=False, default=0, server_default=text("0"))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class WishlistItemORM(Base):
    __tablename__ = "wishlist_items"
    __table_args__ = (
        Index("ix_wishlist_group_user", "group_id", "user_id"),
        CheckConstraint("kind IN ('want', 'avoid')", name="ck_wishlist_kind"),
        CheckConstraint(
            "priority IS NULL OR priority BETWEEN 1 AND 5", name="ck_wishlist_priority"
        ),
        ForeignKeyConstraint(
            ["group_id", "user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="CASCADE",
        ),
    )
    id: Mapped[UUIDPrimaryKey]
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    kind: Mapped[str] = mapped_column(String(8), nullable=False, default="want")
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str | None] = mapped_column(String(2000))
    url: Mapped[str | None] = mapped_column(String(2048))
    category: Mapped[str | None] = mapped_column(String(80))
    priority: Mapped[int | None] = mapped_column()
    size: Mapped[str | None] = mapped_column(String(120))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class ExclusionORM(Base):
    __tablename__ = "exclusions"
    __table_args__ = (
        UniqueConstraint("group_id", "giver_user_id", "receiver_user_id"),
        ForeignKeyConstraint(
            ["group_id", "giver_user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="CASCADE",
        ),
        ForeignKeyConstraint(
            ["group_id", "receiver_user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="CASCADE",
        ),
        CheckConstraint("giver_user_id <> receiver_user_id", name="ck_exclusions_distinct"),
    )
    id: Mapped[UUIDPrimaryKey]
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="CASCADE"), nullable=False
    )
    giver_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    receiver_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )


class DrawORM(Base):
    __tablename__ = "draws"
    __table_args__ = (UniqueConstraint("group_id"), UniqueConstraint("id", "group_id"))
    id: Mapped[UUIDPrimaryKey]
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="RESTRICT"), nullable=False
    )
    drawn_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class DrawParticipantORM(Base):
    __tablename__ = "draw_participants"
    __table_args__ = (
        UniqueConstraint("draw_id", "group_id", "user_id"),
        ForeignKeyConstraint(
            ["draw_id", "group_id"], ["draws.id", "draws.group_id"], ondelete="RESTRICT"
        ),
        ForeignKeyConstraint(
            ["group_id", "user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="RESTRICT",
        ),
    )

    draw_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, nullable=False
    )
    group_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class AssignmentORM(Base):
    __tablename__ = "assignments"
    __table_args__ = (
        UniqueConstraint("draw_id", "giver_user_id"),
        UniqueConstraint("draw_id", "receiver_user_id"),
        ForeignKeyConstraint(
            ["draw_id", "group_id"], ["draws.id", "draws.group_id"], ondelete="RESTRICT"
        ),
        ForeignKeyConstraint(
            ["group_id", "giver_user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="RESTRICT",
        ),
        ForeignKeyConstraint(
            ["group_id", "receiver_user_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="RESTRICT",
        ),
        ForeignKeyConstraint(
            ["draw_id", "group_id", "giver_user_id"],
            [
                "draw_participants.draw_id",
                "draw_participants.group_id",
                "draw_participants.user_id",
            ],
            ondelete="RESTRICT",
        ),
        ForeignKeyConstraint(
            ["draw_id", "group_id", "receiver_user_id"],
            [
                "draw_participants.draw_id",
                "draw_participants.group_id",
                "draw_participants.user_id",
            ],
            ondelete="RESTRICT",
        ),
        CheckConstraint("giver_user_id <> receiver_user_id", name="ck_assignments_distinct"),
    )
    id: Mapped[UUIDPrimaryKey]
    draw_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("draws.id", ondelete="RESTRICT"), nullable=False
    )
    group_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("groups.id", ondelete="RESTRICT"), nullable=False
    )
    giver_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    receiver_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )


class ConversationORM(Base):
    __tablename__ = "conversations"
    id: Mapped[UUIDPrimaryKey]
    assignment_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("assignments.id", ondelete="RESTRICT"),
        unique=True,
        nullable=False,
    )


class MessageORM(Base):
    __tablename__ = "messages"
    __table_args__ = (Index("ix_messages_conversation_created", "conversation_id", "created_at"),)
    id: Mapped[UUIDPrimaryKey]
    conversation_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("conversations.id", ondelete="RESTRICT"), nullable=False
    )
    sender_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    body: Mapped[str] = mapped_column(String(4000), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class GiftStatusORM(Base):
    __tablename__ = "gift_statuses"
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'purchased', 'received')", name="ck_gift_status"),
    )
    id: Mapped[UUIDPrimaryKey]
    assignment_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("assignments.id", ondelete="RESTRICT"),
        unique=True,
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(16), nullable=False, default="pending", server_default=text("'pending'")
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
