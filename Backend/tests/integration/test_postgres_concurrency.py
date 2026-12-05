import asyncio
import os
from collections.abc import AsyncIterator
from concurrent.futures import ThreadPoolExecutor
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.db.models import (
    AssignmentORM,
    ConversationORM,
    DrawORM,
    ExclusionORM,
    GiftStatusORM,
    GroupMemberORM,
    GroupORM,
    InvitationORM,
    UserORM,
    WishlistItemORM,
)
from app.db.session import get_db
from app.main import app
from app.modules.auth import utils as auth_utils

TEST_DATABASE_URL = os.getenv("SECRETLY_TEST_DATABASE_URL")
CURRENT_REVISION = "20261205_01"


@pytest.fixture(scope="module")
def postgres_client():
    if not TEST_DATABASE_URL:
        pytest.skip("Set SECRETLY_TEST_DATABASE_URL to an isolated PostgreSQL test database")
    url = make_url(TEST_DATABASE_URL)
    if url.drivername != "postgresql+asyncpg" or url.host not in {"localhost", "127.0.0.1"}:
        pytest.fail("SECRETLY_TEST_DATABASE_URL must target local PostgreSQL via asyncpg")

    engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool, pool_pre_ping=True)
    sessions = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def verify_database() -> None:
        async with engine.connect() as connection:
            current_db = await connection.scalar(select(func.current_database()))
            if current_db != url.database:
                raise AssertionError("Connected PostgreSQL database does not match the test URL")
            from sqlalchemy import text

            revision = await connection.scalar(text("SELECT version_num FROM alembic_version"))
            if revision != CURRENT_REVISION:
                raise AssertionError(
                    f"Test database must be migrated to {CURRENT_REVISION}; found {revision}"
                )

    asyncio.run(verify_database())

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        async with sessions() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client, sessions
    finally:
        app.dependency_overrides.pop(get_db, None)
        asyncio.run(engine.dispose())


async def create_user(session: AsyncSession, email: str, display_name: str) -> UserORM:
    user = UserORM(
        email=email,
        password_hash="unused-concurrency-test-hash",
        display_name=display_name,
    )
    session.add(user)
    await session.flush()
    return user


def access_headers(user_id: UUID) -> dict[str, str]:
    return {"Authorization": f"Bearer {auth_utils.encode_jwt({'sub': str(user_id)})}"}


def test_concurrent_joins_respect_last_group_slot(postgres_client) -> None:
    client, sessions = postgres_client
    unique = uuid4().hex

    async def prepare() -> tuple[UUID, UUID, str]:
        async with sessions() as db:
            owner = await create_user(db, f"owner-{unique}@example.test", "Owner")
            joiners = [
                await create_user(db, f"join-{i}-{unique}@example.test", f"Joiner {i}")
                for i in range(2)
            ]
            await db.commit()
            return owner.id, joiners[0].id, joiners[1].id, unique

    owner_id, first_id, second_id, suffix = asyncio.run(prepare())
    owner_headers = access_headers(owner_id)
    group_response = client.post(
        "/api/v1/groups", json={"name": f"Join race {suffix}"}, headers=owner_headers
    )
    assert group_response.status_code == 201
    group_id = UUID(group_response.json()["id"])
    invite_response = client.post(
        f"/api/v1/groups/{group_id}/invite", json={"max_uses": 10}, headers=owner_headers
    )
    assert invite_response.status_code == 201
    invite_token = invite_response.json()["token"]

    async def fill_to_one_slot() -> None:
        async with sessions() as db:
            group_members = []
            for i in range(48):
                user = await create_user(db, f"existing-{i}-{suffix}@example.test", f"Existing {i}")
                group_members.append(
                    GroupMemberORM(group_id=group_id, user_id=user.id, role="member")
                )
            db.add_all(group_members)
            await db.commit()

    asyncio.run(fill_to_one_slot())

    def join(user_id: UUID):
        return client.post(
            f"/api/v1/groups/{group_id}/join",
            json={"token": invite_token},
            headers=access_headers(user_id),
        )

    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(join, (first_id, second_id)))

    assert sorted(response.status_code for response in responses) == [200, 409]

    async def check_counts() -> tuple[int, int, int]:
        async with sessions() as db:
            members = await db.scalar(
                select(func.count())
                .select_from(GroupMemberORM)
                .where(GroupMemberORM.group_id == group_id)
            )
            joined_candidates = await db.scalar(
                select(func.count())
                .select_from(GroupMemberORM)
                .where(
                    GroupMemberORM.group_id == group_id,
                    GroupMemberORM.user_id.in_([first_id, second_id]),
                )
            )
            invitation_uses = await db.scalar(
                select(func.max(InvitationORM.use_count)).where(InvitationORM.group_id == group_id)
            )
            return members, joined_candidates, invitation_uses

    assert asyncio.run(check_counts()) == (50, 1, 1)


def test_concurrent_draw_commits_one_complete_assignment_set(postgres_client) -> None:
    client, sessions = postgres_client
    unique = uuid4().hex

    async def prepare() -> tuple[UUID, list[UUID], str]:
        async with sessions() as db:
            owner = await create_user(db, f"draw-owner-{unique}@example.test", "Draw owner")
            members = [
                await create_user(db, f"draw-{i}-{unique}@example.test", f"Draw member {i}")
                for i in range(3)
            ]
            await db.commit()
            return owner.id, [member.id for member in members], unique

    owner_id, member_ids, suffix = asyncio.run(prepare())
    owner_headers = access_headers(owner_id)
    group_response = client.post(
        "/api/v1/groups", json={"name": f"Draw race {suffix}"}, headers=owner_headers
    )
    assert group_response.status_code == 201
    group_id = UUID(group_response.json()["id"])
    invite = client.post(
        f"/api/v1/groups/{group_id}/invite", json={"max_uses": 3}, headers=owner_headers
    ).json()["token"]
    for member_id in member_ids:
        response = client.post(
            f"/api/v1/groups/{group_id}/join",
            json={"token": invite},
            headers=access_headers(member_id),
        )
        assert response.status_code == 200

    def run_draw():
        return client.post(f"/api/v1/groups/{group_id}/draw", headers=owner_headers)

    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda _: run_draw(), range(2)))
    assert sorted(response.status_code for response in responses) == [201, 409]

    async def check_persisted_state() -> tuple[int, int, int, int, int, set[UUID]]:
        async with sessions() as db:
            draw_count = await db.scalar(
                select(func.count()).select_from(DrawORM).where(DrawORM.group_id == group_id)
            )
            assignments = (
                await db.scalars(select(AssignmentORM).where(AssignmentORM.group_id == group_id))
            ).all()
            conversations = await db.scalar(
                select(func.count())
                .select_from(ConversationORM)
                .join(AssignmentORM, AssignmentORM.id == ConversationORM.assignment_id)
                .where(AssignmentORM.group_id == group_id)
            )
            gift_statuses = await db.scalar(
                select(func.count())
                .select_from(GiftStatusORM)
                .join(AssignmentORM, AssignmentORM.id == GiftStatusORM.assignment_id)
                .where(AssignmentORM.group_id == group_id)
            )
            return (
                draw_count,
                len(assignments),
                conversations,
                gift_statuses,
                len({assignment.giver_user_id for assignment in assignments}),
                {assignment.receiver_user_id for assignment in assignments},
            )

    persisted = asyncio.run(check_persisted_state())
    expected_users = {owner_id, *member_ids}
    assert persisted == (1, 4, 4, 4, 4, expected_users)


def test_pre_draw_group_cascade_removes_only_group_children(postgres_client) -> None:
    client, sessions = postgres_client
    unique = uuid4().hex

    async def prepare() -> tuple[UUID, UUID, UUID, str]:
        async with sessions() as db:
            owner = await create_user(db, f"cascade-owner-{unique}@example.test", "Cascade owner")
            member = await create_user(
                db, f"cascade-member-{unique}@example.test", "Cascade member"
            )
            await db.commit()
            return owner.id, member.id, unique

    owner_id, member_id, suffix = asyncio.run(prepare())
    owner_headers = access_headers(owner_id)
    group_response = client.post(
        "/api/v1/groups", json={"name": f"Cascade {suffix}"}, headers=owner_headers
    )
    assert group_response.status_code == 201
    group_id = UUID(group_response.json()["id"])
    invite = client.post(
        f"/api/v1/groups/{group_id}/invite", json={}, headers=owner_headers
    ).json()["token"]
    joined = client.post(
        f"/api/v1/groups/{group_id}/join",
        json={"token": invite},
        headers=access_headers(member_id),
    )
    assert joined.status_code == 200
    for headers, title in (
        (owner_headers, "Owner wish"),
        (access_headers(member_id), "Member wish"),
    ):
        response = client.post(
            f"/api/v1/groups/{group_id}/wishlist", json={"title": title}, headers=headers
        )
        assert response.status_code == 201
    exclusion = client.put(
        f"/api/v1/groups/{group_id}/exclusions",
        json={"receiver_user_ids": [str(member_id)]},
        headers=owner_headers,
    )
    assert exclusion.status_code == 200

    async def delete_and_count() -> tuple[int, int, int, int, int, int]:
        async with sessions() as db:
            await db.execute(delete(GroupORM).where(GroupORM.id == group_id))
            await db.commit()
        async with sessions() as db:
            return (
                await db.scalar(
                    select(func.count()).select_from(GroupORM).where(GroupORM.id == group_id)
                ),
                await db.scalar(
                    select(func.count())
                    .select_from(GroupMemberORM)
                    .where(GroupMemberORM.group_id == group_id)
                ),
                await db.scalar(
                    select(func.count())
                    .select_from(InvitationORM)
                    .where(InvitationORM.group_id == group_id)
                ),
                await db.scalar(
                    select(func.count())
                    .select_from(WishlistItemORM)
                    .where(WishlistItemORM.group_id == group_id)
                ),
                await db.scalar(
                    select(func.count())
                    .select_from(ExclusionORM)
                    .where(ExclusionORM.group_id == group_id)
                ),
                await db.scalar(
                    select(func.count())
                    .select_from(UserORM)
                    .where(UserORM.id.in_([owner_id, member_id]))
                ),
            )

    assert asyncio.run(delete_and_count()) == (0, 0, 0, 0, 0, 2)
