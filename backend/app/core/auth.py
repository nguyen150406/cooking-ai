from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.users.models import User

ISSUER = f"{settings.supabase_url}/auth/v1"
# Downloads Supabase's public keys (JWKS) once and caches them.
jwks_client = jwt.PyJWKClient(f"{ISSUER}/.well-known/jwks.json")
bearer = HTTPBearer(auto_error=False)


def unauthorized() -> HTTPException:
    return HTTPException(
        status_code=401,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None:
        raise unauthorized()
    token = credentials.credentials
    try:
        key = jwks_client.get_signing_key_from_jwt(token).key
        claims = jwt.decode(
            token,
            key,
            algorithms=["ES256"],  # pinned: rejects "alg": "none" and other tricks
            audience="authenticated",
            issuer=ISSUER,
        )
    # ponytail: JWKS download failure also lands here as 401; split out 503 if it
    # ever happens in practice.
    except jwt.PyJWTError:
        raise unauthorized() from None

    sub = claims["sub"]
    user = db.scalars(select(User).where(User.auth_provider_id == sub)).one_or_none()
    if user is None:
        # First visit: add to our users table. ON CONFLICT covers two first
        # requests arriving at the same time.
        db.execute(
            insert(User)
            .values(auth_provider_id=sub, email=claims["email"])
            .on_conflict_do_nothing(index_elements=["auth_provider_id"])
        )
        db.commit()
        user = db.scalars(select(User).where(User.auth_provider_id == sub)).one()
    return user
