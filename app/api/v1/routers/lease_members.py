from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner, get_current_user
from app.models.hostel import Hostel
from app.models.lease import Lease
from app.models.lease_member import LeaseMember
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.room import Room
from app.models.user import User
from app.schema.lease_schema import LeaseMemberCreate, LeaseMemberOut

router = APIRouter(prefix="/api/v1", tags=["lease-members"])

#get current authenticated owner profile.
async def _get_owner_for_user(db: AsyncSession, user: User) -> Owner:
    result = await db.execute(select(Owner).where(Owner.user_id == user.id))
    owner = result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")
    return owner


async def _get_lease_owner(db: AsyncSession, lease_id: str, owner: Owner) -> Lease:
    lease_result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = lease_result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room_result = await db.execute(select(Room).where(Room.id == lease.room_id))
    room = room_result.scalar_one_or_none()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")
    return lease

#Creating lease for renter
@router.post("/leases/{lease_id}/members", status_code=status.HTTP_201_CREATED, response_model=LeaseMemberOut)
async def create_lease_member(
    lease_id: str,
    payload: LeaseMemberCreate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseMemberOut:
    
    owner = await _get_owner_for_user(db, current_user)
    lease = await _get_lease_owner(db, lease_id, owner)

    renter_result = await db.execute(
        select(Renter)
        .where(Renter.id == payload.renter_id)
    )

    renter = renter_result.scalar_one_or_none()
    if renter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Renter not found"
        )

    member = LeaseMember(lease_id=lease.id, renter_id=renter.id, joined_at=payload.joined_at)
    db.add(member)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, 
            detail="Renter already added to this lease"
        )
    
    await db.refresh(member)
    return LeaseMemberOut.model_validate(member)

#Fetching the lease memebers(renters)
@router.get("/leases/{lease_id}/members", response_model=list[LeaseMemberOut])
async def list_lease_members(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    lease_result = await db.execute(
        select(Lease)
        .where(Lease.id == lease_id)
    )
    lease = lease_result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room_result = await db.execute(
        select(Room)
        .where(Room.id == lease.room_id)
    )
    room = room_result.scalar_one_or_none()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    hostel_result = await db.execute(
        select(Hostel)
        .where(Hostel.id == room.hostel_id)
    )
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")

    if current_user.role == "owner":
        owner_result = await db.execute(
            select(Owner)
            .where(Owner.user_id == current_user.id)
        )
        owner = owner_result.scalar_one_or_none()
        if owner is None or hostel.owner_id != owner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")
    elif current_user.role == "renter":
        renter_result = await db.execute(
            select(Renter)
            .where(Renter.user_id == current_user.id)
        )
        renter = renter_result.scalar_one_or_none()
        if renter is None:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Renter profile not found")
        member_result = await db.execute(
            select(LeaseMember)
            .where(LeaseMember.lease_id == lease.id, LeaseMember.renter_id == renter.id)
        )
        if member_result.scalar_one_or_none() is None:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")

    result = await db.execute(
        select(LeaseMember)
        .where(LeaseMember.lease_id == lease.id)
    )
    members = result.scalars().all()
    return [LeaseMemberOut.model_validate(member) for member in members]

#Update the lease members 
@router.patch("/leases/{lease_id}/members/{renter_id}/leave", response_model=LeaseMemberOut)
async def leave_lease_member(
    lease_id: str,
    renter_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseMemberOut:
    
    owner = await _get_owner_for_user(db, current_user)
    lease = await _get_lease_owner(db, lease_id, owner)

    result = await db.execute(select(LeaseMember).where(LeaseMember.lease_id == lease.id, LeaseMember.renter_id == renter_id))
    member = result.scalar_one_or_none()
    if member is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease member not found")

    member.left_at = member.left_at or __import__("datetime").datetime.utcnow()
    await db.commit()
    await db.refresh(member)
    return LeaseMemberOut.model_validate(member)
