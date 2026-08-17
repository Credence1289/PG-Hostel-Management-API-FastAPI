from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_renter
from app.models.renter import Renter
from app.models.user import User
from app.schema.renter_schema import RenterProfileOut, RenterProfileUpdate

router = APIRouter(prefix="/api/v1/renters", tags=["renters"])


@router.get("/me", response_model=RenterProfileOut)
async def get_renter_profile(
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RenterProfileOut:
    result = await db.execute(select(Renter).where(Renter.user_id == current_user.id))
    renter = result.scalar_one_or_none()

    if renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter profile not found")

    return RenterProfileOut.model_validate({
        "id": renter.id,
        "user_id": renter.user_id,
        "full_name": renter.full_name,
        "phone": renter.phone,
        "permanent_address": renter.permanent_address,
        "date_of_birth": renter.date_of_birth,
        "gender": renter.gender,
        "verification_status": renter.verification_status,
        "created_at": renter.created_at,
    })


@router.patch("/me", response_model=RenterProfileOut)
async def update_renter_profile(
    payload: RenterProfileUpdate,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RenterProfileOut:
    result = await db.execute(select(Renter).where(Renter.user_id == current_user.id))
    renter = result.scalar_one_or_none()

    if renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter profile not found")

    if payload.full_name is not None:
        renter.full_name = payload.full_name
    if payload.phone is not None:
        renter.phone = payload.phone
    if payload.permanent_address is not None:
        renter.permanent_address = payload.permanent_address
    if payload.date_of_birth is not None:
        renter.date_of_birth = payload.date_of_birth
    if payload.gender is not None:
        renter.gender = payload.gender
    if payload.verification_status is not None:
        renter.verification_status = payload.verification_status

    await db.commit()
    await db.refresh(renter)

    return RenterProfileOut.model_validate({
        "id": renter.id,
        "user_id": renter.user_id,
        "full_name": renter.full_name,
        "phone": renter.phone,
        "permanent_address": renter.permanent_address,
        "date_of_birth": renter.date_of_birth,
        "gender": renter.gender,
        "verification_status": renter.verification_status,
        "created_at": renter.created_at,
    })


@router.get("/{renter_id}", response_model=RenterProfileOut)
async def get_renter_by_id(
    renter_id: str,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RenterProfileOut:
    current_renter_result = await db.execute(select(Renter).where(Renter.user_id == current_user.id))
    current_renter = current_renter_result.scalar_one_or_none()
    if current_renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter profile not found")

    result = await db.execute(select(Renter).where(Renter.id == renter_id))
    renter = result.scalar_one_or_none()
    if renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter not found")
    if renter.id != current_renter.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this renter")

    return RenterProfileOut.model_validate({
        "id": renter.id,
        "user_id": renter.user_id,
        "full_name": renter.full_name,
        "phone": renter.phone,
        "permanent_address": renter.permanent_address,
        "date_of_birth": renter.date_of_birth,
        "gender": renter.gender,
        "verification_status": renter.verification_status,
        "created_at": renter.created_at,
    })
