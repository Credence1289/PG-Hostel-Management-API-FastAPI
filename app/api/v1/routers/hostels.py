from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner, get_current_user
from app.models.hostel import Hostel
from app.models.owner import Owner
from app.models.user import User
from app.schema.hostel_schema import HostelCreate, HostelOut, HostelUpdate

router = APIRouter(prefix="/api/v1/hostels", tags=["hostels"])

#Hostel listing for owner
@router.post("", status_code=status.HTTP_201_CREATED, response_model=HostelOut)
async def create_hostel(
    payload: HostelCreate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> HostelOut:
    
    owner_result = await db.execute(
        select(Owner)
        .where(Owner.user_id == current_user.id)
    )
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Owner profile not found"
        )

    hostel = Hostel(
        owner_id=owner.id,
        name=payload.name,
        address=payload.address,
        city=payload.city,
        state=payload.state,
        pincode=payload.pincode,
        contact_phone=payload.phone,
    )
    db.add(hostel)
    await db.commit()
    await db.refresh(hostel)

    return HostelOut.model_validate({
        "id": hostel.id,
        "owner_id": hostel.owner_id,
        "name": hostel.name,
        "address": hostel.address,
        "city": hostel.city,
        "state": hostel.state,
        "pincode": hostel.pincode,
        "phone": hostel.contact_phone,
        "created_at": hostel.created_at,
    })

#List of hostels listed on the platform available for both the role.
@router.get("", response_model=list[HostelOut])
async def list_hostels(db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Hostel).order_by(Hostel.created_at.desc()))
    hostels = result.scalars().all()
    return [
        HostelOut.model_validate({
            "id": hostel.id,
            "owner_id": hostel.owner_id,
            "name": hostel.name,
            "address": hostel.address,
            "city": hostel.city,
            "state": hostel.state,
            "pincode": hostel.pincode,
            "phone": hostel.contact_phone,
            "created_at": hostel.created_at,
        })
        for hostel in hostels
    ]

#Hostel listed by current owner.
@router.get("/my", response_model=list[HostelOut])
async def list_my_hostels(
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    owner_result = await db.execute(
        select(Owner)
        .where(Owner.user_id == current_user.id)
    )
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")

    result = await db.execute(
        select(Hostel)
        .where(Hostel.owner_id == owner.id)
        .order_by(Hostel.created_at.desc())
    )
    hostels = result.scalars().all()
    
    return [
        HostelOut.model_validate({
            "id": hostel.id,
            "owner_id": hostel.owner_id,
            "name": hostel.name,
            "address": hostel.address,
            "city": hostel.city,
            "state": hostel.state,
            "pincode": hostel.pincode,
            "phone": hostel.contact_phone,
            "created_at": hostel.created_at,
        })
        for hostel in hostels
    ]

#To fetch the particular hostel and info related to it.
@router.get("/{hostel_id}", response_model=HostelOut)
async def get_hostel(
    hostel_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> HostelOut:
    result = await db.execute(
        select(Hostel)
        .where(Hostel.id == hostel_id)
    )
    hostel = result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")

    return HostelOut.model_validate({
        "id": hostel.id,
        "owner_id": hostel.owner_id,
        "name": hostel.name,
        "address": hostel.address,
        "city": hostel.city,
        "state": hostel.state,
        "pincode": hostel.pincode,
        "phone": hostel.contact_phone,
        "created_at": hostel.created_at,
    })

#Update the hostel information
@router.patch("/{hostel_id}", response_model=HostelOut)
async def update_hostel(
    hostel_id: str,
    payload: HostelUpdate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> HostelOut:
    owner_result = await db.execute(
        select(Owner)
        .where(Owner.user_id == current_user.id)
    )
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")

    result = await db.execute(
        select(Hostel)
        .where(Hostel.id == hostel_id)
    )
    hostel = result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this hostel")

    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "phone":
            hostel.contact_phone = value
        elif hasattr(hostel, field):
            setattr(hostel, field, value)

    await db.commit()
    await db.refresh(hostel)

    return HostelOut.model_validate({
        "id": hostel.id,
        "owner_id": hostel.owner_id,
        "name": hostel.name,
        "address": hostel.address,
        "city": hostel.city,
        "state": hostel.state,
        "pincode": hostel.pincode,
        "phone": hostel.contact_phone,
        "created_at": hostel.created_at,
    })

#Remove the hostel listed on platform 
@router.delete("/{hostel_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_hostel(
    hostel_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    owner_result = await db.execute(
        select(Owner)
        .where(Owner.user_id == current_user.id)
    )
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")

    result = await db.execute(
        select(Hostel)
        .where(Hostel.id == hostel_id)
    )

    hostel = result.scalar_one_or_none()
    
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this hostel")

    await db.delete(hostel)
    await db.commit()
    return None
