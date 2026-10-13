from sqlalchemy import select
from sqlalchemy.orm import Session

from app.users.models import User


def test_create_and_read_user(db: Session) -> None:
    db.add(User(auth_provider_id="google-123", email="bo@gmail.com", display_name="Bố"))
    db.commit()

    user = db.scalars(select(User).where(User.auth_provider_id == "google-123")).one()

    assert user.email == "bo@gmail.com"
    assert user.display_name == "Bố"
    assert user.id is not None
    assert user.created_at.tzinfo is not None
