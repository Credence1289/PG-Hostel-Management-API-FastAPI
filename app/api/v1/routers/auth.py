from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.hashing import hash_password, verify_password
from app.core.token import create_access_token
from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.enum.role_enum import Role
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.user import User
from app.schema.owner_schema import OwnerProfileOut
from app.schema.renter_schema import RenterProfileOut
from app.schema.user_schema import LoginReq, MeResponse, TokenOut, UserIn, UserOut

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

#User Register Endpoint
@router.post("/register", status_code=status.HTTP_201_CREATED, response_model=UserOut)
async def register_user(
    payload: UserIn, 
    db: Annotated[AsyncSession, Depends(get_db)]
) -> UserOut:
    
    result = await db.execute(
        select(User)
        .where(User.email == payload.email.lower())
    )
    existing_user = result.scalar_one_or_none()

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Email already registered"
        )

    user = User(
        email=payload.email.lower(),
        password=hash_password(payload.password),
        role=payload.role,
        is_active=True,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    #Based on the role it choose , User saved in respective role table.
    if payload.role == Role.OWNER:
        owner = Owner(user_id=user.id, full_name=payload.full_name, phone=payload.phone)
        db.add(owner)
        await db.commit()

    elif payload.role == Role.RENTER:
        renter = Renter(user_id=user.id, full_name=payload.full_name, phone=payload.phone)
        db.add(renter)
        await db.commit()

    return UserOut.model_validate({
        "id": user.id,
        "full_name": payload.full_name,
        "role": user.role,
        "phone": payload.phone,
        "email": user.email,
        "created_at": user.created_at,
    })
    # return UserOut
    
#Login endpoint
@router.post("/login", response_model=TokenOut)
async def login_user(
    payload: LoginReq, 
    db: Annotated[AsyncSession, Depends(get_db)]
) -> TokenOut:
    
    result = await db.execute(
        select(User)
        .where(User.email == payload.email.lower())
    )

    user = result.scalar_one_or_none()

    if user is None or not verify_password(payload.password, user.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(
        str(user.id), 
        user.role
    )

    return TokenOut(
        access_token=token, 
        token_type="bearer"
    )

#Self endpoint to get the current authenticated users information.
@router.get("/me", response_model=MeResponse)
async def get_auth_me(
    current_user: Annotated[User, Depends(get_current_user)], 
    db: Annotated[AsyncSession, Depends(get_db)]
)-> MeResponse:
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
        "full_name": owner.full_name if owner else (renter.full_name if renter else ""),
        "role": current_user.role,
        "phone": owner.phone if owner else (renter.phone if renter else ""),
        "email": current_user.email,
        "created_at": current_user.created_at,
    })

    return MeResponse(
        user=user_payload, 
        owner=owner_payload, 
        renter=renter_payload
    )
