from typing import Annotated
from fastapi.security import OAuth2PasswordBearer

from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.token import decode_token 
from app.database.session import get_db
from app.models.user import User
from app.models.owner import Owner
from app.models.renter import Renter
from app.enum.role_enum import Role

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/v1/auth/login"
)

#To get current user 
async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:

    payload = decode_token(token)
    if payload is None or not isinstance(payload, dict):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(
        select(User).where(User.id == user_id)
    )

    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Inactive user",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user

#To get owner
async def get_current_owner(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:

    if current_user.role != Role.OWNER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Owner access required",
        )

    result = await db.execute(
        select(Owner).where(Owner.user_id == current_user.id)
    )

    owner = result.scalar_one_or_none()

    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Owner profile not found",
        )

    return current_user

#to get current renter
async def get_current_renter(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:


    if current_user.role != Role.RENTER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Renter access required",
        )

    result = await db.execute(
        select(Renter).where(Renter.user_id == current_user.id)
    )

    renter = result.scalar_one_or_none()

    if renter is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Renter profile not found",
        )

    return current_user