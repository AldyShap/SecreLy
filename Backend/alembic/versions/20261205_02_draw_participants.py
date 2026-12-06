"""Snapshot draw membership and constrain assignments to it.

Revision ID: 20261205_02
Revises: 20261205_01
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import context, op

revision: str = "20261205_02"
down_revision: str | None = "20261205_01"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    table_exists = not context.is_offline_mode() and sa.inspect(op.get_bind()).has_table(
        "draw_participants"
    )
    if not table_exists:
        op.create_table(
            "draw_participants",
            sa.Column("draw_id", sa.Uuid(as_uuid=True), nullable=False),
            sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
            sa.Column("group_id", sa.Uuid(as_uuid=True), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.func.now(),
                nullable=False,
            ),
            sa.ForeignKeyConstraint(
                ["draw_id", "group_id"], ["draws.id", "draws.group_id"],
                name="fk_draw_participants_draw_group", ondelete="RESTRICT",
            ),
            sa.ForeignKeyConstraint(
                ["group_id", "user_id"], ["group_members.group_id", "group_members.user_id"],
                name="fk_draw_participants_membership", ondelete="RESTRICT",
            ),
            sa.PrimaryKeyConstraint("draw_id", "user_id", name="pk_draw_participants"),
            sa.UniqueConstraint(
                "draw_id", "group_id", "user_id", name="uq_draw_participants_draw_group_user"
            ),
        )

    # Preserve historical draws. Every completed assignment includes both sides;
    # the union recovers the complete snapshot without exposing pairings.
    op.execute(
        sa.text(
            "INSERT INTO draw_participants (draw_id, group_id, user_id) "
            "SELECT draw_id, group_id, giver_user_id FROM assignments "
            "UNION SELECT draw_id, group_id, receiver_user_id FROM assignments"
        )
    )
    op.create_foreign_key(
        "fk_assignments_draw_participants_giver", "assignments", "draw_participants",
        ["draw_id", "group_id", "giver_user_id"], ["draw_id", "group_id", "user_id"],
        ondelete="RESTRICT",
    )
    op.create_foreign_key(
        "fk_assignments_draw_participants_receiver", "assignments", "draw_participants",
        ["draw_id", "group_id", "receiver_user_id"], ["draw_id", "group_id", "user_id"],
        ondelete="RESTRICT",
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_assignments_draw_participants_receiver", "assignments", type_="foreignkey"
    )
    op.drop_constraint("fk_assignments_draw_participants_giver", "assignments", type_="foreignkey")
    op.drop_table("draw_participants")
