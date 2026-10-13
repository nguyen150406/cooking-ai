import time
from collections.abc import Iterator
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core import auth
from app.core.db import get_db
from app.main import app
from app.users.models import User

# Our own "stamp" for tests; the backend is told to trust its public half.
TEST_KEY = ec.generate_private_key(ec.SECP256R1())


@pytest.fixture
def client(db: Session, monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setattr(
        auth.jwks_client,
        "get_signing_key_from_jwt",
        lambda token: SimpleNamespace(key=TEST_KEY.public_key()),
    )
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()


def make_token(key=TEST_KEY, algorithm: str = "ES256", **overrides) -> str:
    claims = {
        "sub": "supabase-user-1",
        "email": "bo@gmail.com",
        "aud": "authenticated",
        "iss": auth.ISSUER,
        "exp": int(time.time()) + 3600,
    } | overrides
    return jwt.encode(claims, key, algorithm=algorithm)


def get_me(client: TestClient, token: str) -> int:
    return client.get("/me", headers={"Authorization": f"Bearer {token}"}).status_code


def test_me_without_token_returns_401(client: TestClient) -> None:
    assert client.get("/me").status_code == 401


def test_me_with_garbage_token_returns_401(client: TestClient) -> None:
    assert get_me(client, "not-a-jwt") == 401


def test_me_with_forged_signature_returns_401(client: TestClient) -> None:
    attacker_key = ec.generate_private_key(ec.SECP256R1())
    assert get_me(client, make_token(key=attacker_key)) == 401


def test_me_with_expired_token_returns_401(client: TestClient) -> None:
    assert get_me(client, make_token(exp=int(time.time()) - 60)) == 401


def test_me_with_alg_none_returns_401(client: TestClient) -> None:
    assert get_me(client, make_token(key=None, algorithm="none")) == 401


def test_me_with_wrong_issuer_returns_401(client: TestClient) -> None:
    other = "https://someone-else.supabase.co/auth/v1"
    assert get_me(client, make_token(iss=other)) == 401


def test_me_creates_user_on_first_call_only(client: TestClient, db: Session) -> None:
    token = make_token()
    headers = {"Authorization": f"Bearer {token}"}

    first = client.get("/me", headers=headers)
    second = client.get("/me", headers=headers)

    assert first.status_code == 200
    assert first.json()["email"] == "bo@gmail.com"
    assert second.json() == first.json()
    assert db.scalar(select(func.count()).select_from(User)) == 1
