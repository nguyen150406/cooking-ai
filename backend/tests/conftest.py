import os
from collections.abc import Iterator

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy.orm import Session

# Tests always use cooking_test, never the dev database from .env.
os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://cooking:cooking@127.0.0.1:5433/cooking_test",
)
os.environ["SUPABASE_URL"] = "https://test-project.supabase.co"

from app.core.db import engine  # must import after env vars are set


@pytest.fixture(scope="session")
def migrated_db() -> None:
    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture
def db(migrated_db: None) -> Iterator[Session]:
    """Session inside a transaction that is rolled back after each test."""
    with engine.connect() as connection:
        transaction = connection.begin()
        session = Session(bind=connection, join_transaction_mode="create_savepoint")
        yield session
        session.close()
        transaction.rollback()
