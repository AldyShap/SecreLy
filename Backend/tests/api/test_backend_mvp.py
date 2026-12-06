import asyncio
import os
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select, text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.db.base import Base
from app.db.models import AssignmentORM, ConversationORM, DrawORM, DrawParticipantORM
from app.db.session import get_db
from app.main import app
from app.modules.draw.router import make_matching


@pytest.fixture
def auth_client(tmp_path: Path):
    test_database_url = os.getenv("SECRETLY_TEST_DATABASE_URL")
    if test_database_url:
        url = make_url(test_database_url)
        if url.drivername != "postgresql+asyncpg" or url.host not in {"localhost", "127.0.0.1"}:
            pytest.fail("SECRETLY_TEST_DATABASE_URL must target local PostgreSQL via asyncpg")
        engine = create_async_engine(test_database_url, poolclass=NullPool, pool_pre_ping=True)
    else:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{tmp_path / 'mvp.sqlite3'}", poolclass=NullPool
        )
    sessions = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def create_schema() -> None:
        if test_database_url:
            async with engine.connect() as connection:
                revision = await connection.scalar(text("SELECT version_num FROM alembic_version"))
                assert revision == "20261205_02"
        else:
            async with engine.begin() as connection:
                await connection.run_sync(Base.metadata.create_all)

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        async with sessions() as session:
            yield session

    asyncio.run(create_schema())
    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client, sessions
    finally:
        app.dependency_overrides.pop(get_db, None)
        asyncio.run(engine.dispose())


def test_group_invite_draw_privacy_chat_and_gift_flow(auth_client) -> None:
    client, sessions = auth_client
    run_id = uuid4().hex
    users = []
    for i in range(5):
        response = client.post(
            "/api/v1/auth/register",
            json={
                "email": f"participant{i}-{run_id}@example.com",
                "password": "safe-password-123",
                "display_name": f"Participant {i}",
            },
        )
        assert response.status_code == 201
        body = response.json()
        users.append(
            {
                "id": UUID(body["user"]["id"]),
                "token": body["access_token"],
                "headers": {"Authorization": f"Bearer {body['access_token']}"},
            }
        )
    owner = users[0]
    participants = users[:4]
    outsider = users[4]

    group_response = client.post(
        "/api/v1/groups", json={"name": "Holiday"}, headers=owner["headers"]
    )
    assert group_response.status_code == 201
    group = group_response.json()
    group_id = group["id"]
    assert (
        client.post(f"/api/v1/groups/{group_id}/draw", headers=owner["headers"]).status_code == 409
    )
    assert (
        client.post(
            f"/api/v1/groups/{group_id}/invite",
            json={"expires_at": datetime.now(UTC).replace(tzinfo=None).isoformat()},
            headers=owner["headers"],
        ).status_code
        == 422
    )
    invite = client.post(
        f"/api/v1/groups/{group_id}/invite", json={"max_uses": 3}, headers=owner["headers"]
    ).json()
    expired_invite = client.post(
        f"/api/v1/groups/{group_id}/invite",
        json={"expires_at": (datetime.now(UTC) - timedelta(hours=1)).isoformat()},
        headers=owner["headers"],
    ).json()
    for participant in participants[1:]:
        headers = participant["headers"]
        joined = client.post(
            f"/api/v1/groups/{group_id}/join", json={"token": invite["token"]}, headers=headers
        )
        assert joined.status_code == 200
        assert (
            client.post(
                f"/api/v1/groups/{group_id}/join", json={"token": invite["token"]}, headers=headers
            ).status_code
            == 200
        )
    assert (
        client.post(
            f"/api/v1/groups/{group_id}/join",
            json={"token": invite["token"]},
            headers=outsider["headers"],
        ).status_code
        == 404
    )
    assert (
        client.post(
            f"/api/v1/groups/{group_id}/join",
            json={"token": expired_invite["token"]},
            headers=outsider["headers"],
        ).status_code
        == 404
    )

    wishlist_ids = {}
    for i, participant in enumerate(participants):
        added = client.post(
            f"/api/v1/groups/{group_id}/wishlist",
            json={"title": f"Gift {i}", "size": "M", "kind": "want"},
            headers=participant["headers"],
        )
        assert added.status_code == 201
        wishlist_ids[participant["id"]] = added.json()["id"]
        own = client.get(
            f"/api/v1/groups/{group_id}/wishlist", headers=participant["headers"]
        ).json()["items"]
        assert [item["id"] for item in own] == [added.json()["id"]]
    temporary_item = client.post(
        f"/api/v1/groups/{group_id}/wishlist",
        json={"title": "Delete this one"},
        headers=owner["headers"],
    ).json()
    assert (
        client.delete(
            f"/api/v1/wishlist/{temporary_item['id']}", headers=owner["headers"]
        ).status_code
        == 204
    )
    assert (
        client.delete(
            f"/api/v1/wishlist/{wishlist_ids[participants[1]['id']]}",
            headers=owner["headers"],
        ).status_code
        == 404
    )
    assert (
        client.get(
            f"/api/v1/groups/{group_id}/wishlist", headers=participants[1]["headers"]
        ).json()["items"][0]["id"]
        == wishlist_ids[participants[1]["id"]]
    )
    assert (
        client.patch(
            f"/api/v1/wishlist/{wishlist_ids[participants[1]['id']]}",
            json={"title": "Updated gift"},
            headers=participants[1]["headers"],
        ).status_code
        == 200
    )
    assert (
        client.patch(
            f"/api/v1/wishlist/{wishlist_ids[participants[1]['id']]}",
            json={"title": "Stolen edit"},
            headers=owner["headers"],
        ).status_code
        == 404
    )

    assert (
        client.put(
            f"/api/v1/groups/{group_id}/exclusions",
            json={"receiver_user_ids": [str(participants[1]["id"])]},
            headers=owner["headers"],
        ).status_code
        == 200
    )
    assert (
        client.post(
            f"/api/v1/groups/{group_id}/draw", headers=participants[1]["headers"]
        ).status_code
        == 403
    )
    draw = client.post(f"/api/v1/groups/{group_id}/draw", headers=owner["headers"])
    assert draw.status_code == 201
    assert (
        client.post(f"/api/v1/groups/{group_id}/draw", headers=owner["headers"]).status_code == 409
    )
    assignment_by_giver = {}

    async def draw_snapshot() -> set[UUID]:
        async with sessions() as db:
            saved_draw = await db.scalar(select(DrawORM).where(DrawORM.group_id == UUID(group_id)))
            return set(
                (
                    await db.scalars(
                        select(DrawParticipantORM.user_id).where(
                            DrawParticipantORM.draw_id == saved_draw.id
                        )
                    )
                ).all()
            )

    assert asyncio.run(draw_snapshot()) == {member["id"] for member in participants}
    for participant in participants:
        response = client.get(
            f"/api/v1/groups/{group_id}/draw/my-assignment", headers=participant["headers"]
        )
        assert response.status_code == 200
        assert set(response.json()) == {"group_id", "receiver", "wishlist"}
        assignment = response.json()
        giver_id = participant["id"]
        receiver_id = UUID(assignment["receiver"]["id"])
        assert giver_id != receiver_id
        assert assignment["wishlist"][0]["title"] == (
            "Updated gift"
            if receiver_id == participants[1]["id"]
            else "Gift "
            + str(next(i for i, member in enumerate(participants) if member["id"] == receiver_id))
        )
        assignment_by_giver[giver_id] = receiver_id
        arbitrary_wishlist = client.get(
            f"/api/v1/groups/{group_id}/wishlist",
            params={"user_id": str(receiver_id)},
            headers=participant["headers"],
        )
        assert [item["id"] for item in arbitrary_wishlist.json()["items"]] == [
            wishlist_ids[giver_id]
        ]
    assert set(assignment_by_giver.values()) == {member["id"] for member in participants}
    assert assignment_by_giver[owner["id"]] != participants[1]["id"]
    assert (
        client.post(
            f"/api/v1/groups/{group_id}/wishlist",
            json={"title": "Too late"},
            headers=owner["headers"],
        ).status_code
        == 409
    )
    assert (
        client.get(
            f"/api/v1/groups/{group_id}/draw/assignments", headers=owner["headers"]
        ).status_code
        == 404
    )

    async def conversation_for(giver_id: UUID) -> UUID:
        async with sessions() as db:
            assignment = await db.scalar(
                select(AssignmentORM).where(
                    AssignmentORM.group_id == UUID(group_id),
                    AssignmentORM.giver_user_id == giver_id,
                )
            )
            conversation = await db.scalar(
                select(ConversationORM).where(ConversationORM.assignment_id == assignment.id)
            )
            return conversation.id

    conversation_ids = {
        member["id"]: asyncio.run(conversation_for(member["id"])) for member in participants
    }
    for participant in participants:
        conversations = client.get(
            "/api/v1/conversations", headers=participant["headers"]
        )
        assert conversations.status_code == 200
        own_group_conversations = [
            item for item in conversations.json()["items"] if item["group_id"] == group_id
        ]
        assert {item["role"] for item in own_group_conversations} == {"giver", "receiver"}
        assert len(own_group_conversations) == 2

    for i, giver in enumerate(participants):
        conversation_id = conversation_ids[giver["id"]]
        for page in range(5 if i == 0 else 1):
            sent = client.post(
                f"/api/v1/conversations/{conversation_id}/messages",
                json={"body": f"Message {i}-{page}"},
                headers=giver["headers"],
            )
            assert sent.status_code == 201
        receiver = next(
            member for member in participants if member["id"] == assignment_by_giver[giver["id"]]
        )
        history = client.get(
            f"/api/v1/conversations/{conversation_id}/messages", headers=receiver["headers"]
        )
        assert history.status_code == 200
        assert all(item["sender"] == "secret_santa" for item in history.json()["items"])
        stranger = next(
            member for member in participants if member["id"] not in (giver["id"], receiver["id"])
        )
        assert (
            client.get(
                f"/api/v1/conversations/{conversation_id}/messages", headers=stranger["headers"]
            ).status_code
            == 404
        )

    paginated_ids = []
    paginated_pages = []
    cursor = None
    for _ in range(10):
        params = {"limit": 2}
        if cursor:
            params["before"] = cursor
        page = client.get(
            f"/api/v1/conversations/{conversation_ids[owner['id']]}/messages",
            params=params,
            headers=owner["headers"],
        ).json()
        paginated_ids.extend(message["id"] for message in page["items"])
        paginated_pages.append([message["created_at"] for message in page["items"]])
        cursor = page["next_cursor"]
        if cursor is None:
            break
    else:
        raise AssertionError("Message pagination did not reach the end")
    assert len(paginated_ids) == 5
    assert len(set(paginated_ids)) == 5
    assert all(page == sorted(page) for page in paginated_pages)
    assert [time for page in reversed(paginated_pages) for time in page] == sorted(
        time for page in paginated_pages for time in page
    )
    assert (
        client.get(
            f"/api/v1/conversations/{conversation_ids[owner['id']]}/messages",
            headers=outsider["headers"],
        ).status_code
        == 404
    )

    for member in participants:
        assert client.post(
            f"/api/v1/groups/{group_id}/gift/purchased", headers=member["headers"]
        ).json() == {"status": "purchased"}
    for member in participants:
        assert client.get(
            f"/api/v1/groups/{group_id}/gift/status", headers=member["headers"]
        ).json() == {"status": "purchased", "received_status": "purchased"}
    for receiver in participants:
        status_before_receive = client.get(
            f"/api/v1/groups/{group_id}/gift/status", headers=receiver["headers"]
        ).json()
        assert client.post(
            f"/api/v1/groups/{group_id}/gift/received", headers=receiver["headers"]
        ).json() == {"status": "received"}
        receiver_status = client.get(
            f"/api/v1/groups/{group_id}/gift/status", headers=receiver["headers"]
        ).json()
        assert receiver_status["status"] == status_before_receive["status"]
        assert receiver_status["received_status"] == "received"
    for member in participants:
        own_status = client.get(
            f"/api/v1/groups/{group_id}/gift/status", headers=member["headers"]
        ).json()
        assert own_status == {"status": "received", "received_status": "received"}
    assert client.get(f"/api/v1/groups/{group_id}/progress", headers=owner["headers"]).json() == {
        "member_count": 4,
        "purchased_count": 4,
        "received_count": 4,
    }
    assert (
        client.get(
            f"/api/v1/groups/{group_id}/progress", headers=participants[1]["headers"]
        ).status_code
        == 403
    )
    assert client.get(f"/api/v1/groups/{group_id}", headers=outsider["headers"]).status_code == 404


def test_matching_honors_exclusions_and_reports_impossible_graph() -> None:
    a, b, c = UUID(int=1), UUID(int=2), UUID(int=3)
    assignment = make_matching([a, b, c], {(a, b)})
    assert set(assignment) == {a, b, c}
    assert set(assignment.values()) == {a, b, c}
    assert all(giver != receiver for giver, receiver in assignment.items())
    assert assignment[a] != b

    try:
        make_matching([a, b, c], {(a, b), (a, c)})
    except Exception as exc:
        assert getattr(exc, "status_code", None) == 422
        assert exc.detail == "DRAW_NOT_POSSIBLE"
    else:
        raise AssertionError("An impossible matching was accepted")
