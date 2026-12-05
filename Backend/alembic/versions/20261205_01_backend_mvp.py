"""Add groups, wishlists, draw, chat and gift tracking.

Revision ID: 20261205_01
Revises: 20261204_01
"""

from collections.abc import Sequence

from alembic import op
from app.db import models  # noqa: F401
from app.db.base import Base

revision: str = "20261205_01"
down_revision: str | None = "20261204_01"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TABLES = [
    "groups",
    "group_members",
    "invitations",
    "wishlist_items",
    "exclusions",
    "draws",
    "assignments",
    "conversations",
    "messages",
    "gift_statuses",
]


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind, tables=[Base.metadata.tables[name] for name in TABLES])


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(
        bind=bind, tables=[Base.metadata.tables[name] for name in reversed(TABLES)]
    )
