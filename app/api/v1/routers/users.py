from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.user import User
from app.schema.owner_schema import OwnerProfileOut
from app.schema.renter_schema import RenterProfileOut
from app.schema.user_schema import MeResponse, UserOut

router = APIRouter(prefix="/api/v1/users", tags=["users"])

#To fetch the current user
@router.get("/me", response_model=MeResponse)
async def get_current_user_profile(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    owner_result = await db.execute(
        select(Owner)
        .where(Owner.user_id == current_user.id)
    )
    owner = owner_result.scalar_one_or_none()

    renter_result = await db.execute(
        select(Renter)
        .where(Renter.user_id == current_user.id)
    )
    renter = renter_result.scalar_one_or_none()

    owner_payload = None
    renter_payload = None
    if owner is not None:
        owner_payload = OwnerProfileOut.model_validate({
            "id": owner.id,
            "user_id": owner.user_id,
            "full_name": owner.full_name,
            "phone": owner.phone,
            "email": current_user.email,
            "created_at": owner.created_at,
        })

    if renter is not None:
        renter_payload = RenterProfileOut.model_validate({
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

    user_payload = UserOut.model_validate({
        "id": current_user.id,
        "name": owner.full_name if owner else (renter.full_name if renter else ""),
        "role": current_user.role,
        "phone": owner.phone if owner else (renter.phone if renter else ""),
        "email": current_user.email,
        "created_at": current_user.created_at,
    })

    return MeResponse(user=user_payload, owner=owner_payload, renter=renter_payload)
