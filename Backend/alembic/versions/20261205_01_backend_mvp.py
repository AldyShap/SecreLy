"""Add groups, wishlists, draw, chat and gift tracking.

Revision ID: 20261205_01
Revises: 20261204_01
"""

from collections.abc import Sequence

from sqlalchemy import ForeignKeyConstraint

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
    # This revision represents the original schema, before draw snapshots were
    # introduced in 20261205_02. Keep its assignments table historically stable.
    assignments = Base.metadata.tables["assignments"]
    deferred_snapshot_fks = [
        constraint
        for constraint in assignments.constraints
        if isinstance(constraint, ForeignKeyConstraint)
        and any(
            element.target_fullname.startswith("draw_participants.")
            for element in constraint.elements
        )
    ]
    for constraint in deferred_snapshot_fks:
        assignments.constraints.remove(constraint)
    try:
        Base.metadata.create_all(bind=bind, tables=[Base.metadata.tables[name] for name in TABLES])
    finally:
        for constraint in deferred_snapshot_fks:
            assignments.append_constraint(constraint)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(
        bind=bind, tables=[Base.metadata.tables[name] for name in reversed(TABLES)]
    )
