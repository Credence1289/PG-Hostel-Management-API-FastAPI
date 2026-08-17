from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner, get_current_renter, get_current_user
from app.models.complaint import Complaint
from app.models.lease import Lease
from app.models.lease_member import LeaseMember
from app.models.hostel import Hostel
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.room import Room
from app.models.user import User
from app.schema.complaint_schema import ComplaintCreate, ComplaintOut, ComplaintUpdate

router = APIRouter(prefix="/api/v1", tags=["complaints"])

#To get the renter profile for the current user
async def _get_renter_for_user(
    db: AsyncSession, 
    current_user: User
) -> Renter:
    
    result = await db.execute(
        select(Renter)
        .where(Renter.user_id == current_user.id)
    )
    renter = result.scalar_one_or_none()

    if renter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Renter profile not found"
        )
    
    return renter

#Submitting complaints regarding the room or hostel facilities.
@router.post("/complaints", status_code=status.HTTP_201_CREATED, response_model=ComplaintOut)
async def create_complaint(
    payload: ComplaintCreate,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ComplaintOut:
    
    renter = await _get_renter_for_user(db, current_user)

    active_membership_result = await db.execute(
        select(LeaseMember)
        .join(Lease, LeaseMember.lease_id == Lease.id)
        .where(LeaseMember.renter_id == renter.id, LeaseMember.left_at.is_(None), Lease.status == "ACTIVE")
        .order_by(Lease.created_at.desc())
    )
    active_membership = active_membership_result.scalars().first()
    if active_membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="An approved active lease is required to submit a complaint"
        )

    active_lease_result = await db.execute(select(Lease).where(Lease.id == active_membership.lease_id))
    active_lease = active_lease_result.scalar_one()

    room_id = payload.room_id or active_lease.room_id

    if payload.room_id is not None and payload.room_id != active_lease.room_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="You can only submit complaints for your active leased room"
        )

    room_result = await db.execute(select(Room).where(Room.id == room_id))
    room = room_result.scalar_one_or_none()

    if room is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Room not found"
        )

    membership_result = await db.execute(
        select(LeaseMember)
        .join(Lease, LeaseMember.lease_id == Lease.id)
        .where(
            Lease.id == active_lease.id,
            Lease.status == "ACTIVE",
            LeaseMember.renter_id == renter.id,
            LeaseMember.left_at.is_(None),
        )
    )
    if membership_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only submit complaints for your active leased room",
        )

    complaint = Complaint(
        renter_id=renter.id,
        room_id=room.id,
        description=payload.description,
        severity=payload.severity,
        status=payload.status,
    )

    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)

    return ComplaintOut.model_validate(complaint)

#Listing complaints based on the role of the user.
@router.get("/complaints", response_model=list[ComplaintOut])
async def list_complaints(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    if current_user.role == "renter":
        renter = await _get_renter_for_user(db, current_user)

        result = await db.execute(
            select(Complaint)
            .where(Complaint.renter_id == renter.id)
        )
        complaints = result.scalars().all()

        return [ComplaintOut.model_validate(item) for item in complaints]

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
    
    result = await db.execute(
        select(Complaint)
    )
    complaints = result.scalars().all()
    authorized = []

    for complaint in complaints:
        room_result = await db.execute(
            select(Room).where(Room.id == complaint.room_id)
        )
        room = room_result.scalar_one_or_none()
        if room is None:
            continue
        hostel_result = await db.execute(
            select(Hostel)
            .where(Hostel.id == room.hostel_id)
        )
        hostel = hostel_result.scalar_one_or_none()
        if hostel and hostel.owner_id == owner.id:
            authorized.append(complaint)

    return [ComplaintOut.model_validate(item) for item in authorized]

#Complaints submited by the current renter.
@router.get("/complaints/me", response_model=list[ComplaintOut])
async def get_my_complaints(
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    renter = await _get_renter_for_user(db, current_user)

    result = await db.execute(
        select(Complaint)
        .where(Complaint.renter_id == renter.id)
    )
    complaints = result.scalars().all()

    return [ComplaintOut.model_validate(item) for item in complaints]

#To fetch particular complaint
@router.get("/complaints/{complaint_id}", response_model=ComplaintOut)
async def get_complaint(
    complaint_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ComplaintOut:
    
    result = await db.execute(
        select(Complaint)
        .where(Complaint.id == complaint_id)
    )
    complaint = result.scalar_one_or_none()
    if complaint is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )

    if current_user.role == "renter":
        renter = await _get_renter_for_user(db, current_user)
        if complaint.renter_id != renter.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Not authorized to access this complaint"
            )
    else:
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
        
        room_result = await db.execute(
            select(Room)
            .where(Room.id == complaint.room_id)
        )
        room = room_result.scalar_one_or_none()
        if room is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Room not found"
            )
        hostel_result = await db.execute(
            select(Hostel)
            .where(Hostel.id == room.hostel_id)
        )
        hostel = hostel_result.scalar_one_or_none()
        if hostel is None or hostel.owner_id != owner.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Not authorized to access this complaint"
            )

    return ComplaintOut.model_validate(complaint)


@router.patch("/complaints/{complaint_id}", response_model=ComplaintOut)
async def update_complaint(
    complaint_id: str,
    payload: ComplaintUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ComplaintOut:

    result = await db.execute(
        select(Complaint)
        .where(Complaint.id == complaint_id)
    )
    complaint = result.scalar_one_or_none()
    if complaint is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Complaint not found"
        )

    updates = payload.model_dump(exclude_unset=True)

    if current_user.role == "renter":
        renter = await _get_renter_for_user(db, current_user)
        if complaint.renter_id != renter.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Not authorized to edit this complaint"
            )
        if complaint.status not in (None, "Pending"):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, 
                detail="Only complaints that are still Pending can be edited"
            )
        if "status" in updates:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Renters cannot change complaint status"
            )
    else:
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

        room_result = await db.execute(
            select(Room)
            .where(Room.id == complaint.room_id)
        )
        room = room_result.scalar_one_or_none()
        if room is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Room not found"
            )
        
        hostel_result = await db.execute(
            select(Hostel)
            .where(Hostel.id == room.hostel_id)
         )
        hostel = hostel_result.scalar_one_or_none()
        if hostel is None or hostel.owner_id != owner.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Not authorized to access this complaint"
            )

    for field, value in updates.items():
        setattr(complaint, field, value)

    await db.commit()
    await db.refresh(complaint)
    return ComplaintOut.model_validate(complaint)

#Delete a complaint. Renters may delete their own complaint while it is still
#Pending; owners delete any complaint filed against their hostels.
@router.delete("/complaints/{complaint_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_complaint(
    complaint_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    result = await db.execute(
        select(Complaint)
        .where(Complaint.id == complaint_id)
    )
    complaint = result.scalar_one_or_none()
    if complaint is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Complaint not found"
        )

    if current_user.role == "renter":
        renter = await _get_renter_for_user(db, current_user)
        if complaint.renter_id != renter.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to delete this complaint"
            )
        if complaint.status is not None and complaint.status != "Pending":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, 
                detail="Only complaints that are still Pending can be deleted"
            )
    else:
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

        room_result = await db.execute(
            select(Room)
            .where(Room.id == complaint.room_id)
        )
        room = room_result.scalar_one_or_none()
        if room is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Room not found"
            )
        hostel_result = await db.execute(
            select(Hostel)
            .where(Hostel.id == room.hostel_id)
        )
        hostel = hostel_result.scalar_one_or_none()
        if hostel is None or hostel.owner_id != owner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this complaint")

    await db.delete(complaint)
    await db.commit()