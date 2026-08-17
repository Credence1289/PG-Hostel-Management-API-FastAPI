from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner
from app.models.owner import Owner
from app.models.user import User
from app.schema.owner_schema import OwnerProfileOut

router = APIRouter(prefix="/api/v1/owners", tags=["owners"])


@router.get("/me", response_model=OwnerProfileOut)
async def get_owner_profile(
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OwnerProfileOut:
    result = await db.execute(select(Owner).where(Owner.user_id == current_user.id))
    owner = result.scalar_one_or_none()

    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")

    return OwnerProfileOut.model_validate({
        "id": owner.id,
        "user_id": owner.user_id,
        "name": owner.full_name,
        "phone": owner.phone,
        "email": current_user.email,
        "created_at": owner.created_at,
    })


@router.patch("/me", response_model=OwnerProfileOut)
async def update_owner_profile(
    payload: dict[str, Any],
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OwnerProfileOut:
    result = await db.execute(select(Owner).where(Owner.user_id == current_user.id))
    owner = result.scalar_one_or_none()

    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")

    if "full_name" in payload and payload["full_name"] is not None:
        owner.full_name = payload["full_name"]
    if "phone" in payload:
        owner.phone = payload["phone"]

    await db.commit()
    await db.refresh(owner)

    return OwnerProfileOut.model_validate({
        "id": owner.id,
        "user_id": owner.user_id,
        "name": owner.full_name,
        "phone": owner.phone,
        "email": current_user.email,
        "created_at": owner.created_at,
    })
