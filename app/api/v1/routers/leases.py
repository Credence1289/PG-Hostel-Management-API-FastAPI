from typing import Annotated
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner, get_current_renter, get_current_user
from app.models.hostel import Hostel
from app.models.lease import Lease
from app.models.lease_member import LeaseMember
from app.models.mess import Mess
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.room import Room
from app.models.user import User
from app.enum.lease_enum import LeaseStatus
from app.schema.lease_schema import LeaseCreate, LeaseOut, LeaseUpdate

router = APIRouter(prefix="/api/v1", tags=["leases"])


async def _get_owner_for_user(db: AsyncSession, current_user: User) -> Owner:
    owner_result = await db.execute(select(Owner).where(Owner.user_id == current_user.id))
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")
    return owner


async def _get_renter_for_user(db: AsyncSession, current_user: User) -> Renter:
    renter_result = await db.execute(select(Renter).where(Renter.user_id == current_user.id))
    renter = renter_result.scalar_one_or_none()
    if renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter profile not found")
    return renter


async def _get_room_by_id(db: AsyncSession, room_id: str) -> Room:
    room_result = await db.execute(select(Room).where(Room.id == room_id))
    room = room_result.scalar_one_or_none()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")
    return room


@router.post("/rooms/{room_id}/leases", status_code=status.HTTP_201_CREATED, response_model=LeaseOut)
async def create_lease(
    room_id: str,
    payload: LeaseCreate,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    """
    Renter-initiated booking request. Always created as PENDING regardless
    of what the client sends in payload.status — approval is the owner's
    decision, not the renter's. The requesting renter is attached as a
    lease member up front (joined_at stays null until the owner approves)
    so the owner can see who is asking.
    """
    renter = await _get_renter_for_user(db, current_user)
    room = await _get_room_by_id(db, room_id)

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")

    # Prevent double-booking: block a new request if the room already has
    # an active lease or another pending request awaiting approval.
    existing_result = await db.execute(
        select(Lease).where(
            Lease.room_id == room.id,
            Lease.status.in_([LeaseStatus.ACTIVE, LeaseStatus.PENDING]),
        )
    )
    if existing_result.scalars().first() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This room already has an active lease or a pending request",
        )

    # Optional mess opt-in: must belong to the same hostel as the room.
    mess_id = None
    if payload.mess_id is not None:
        mess_result = await db.execute(select(Mess).where(Mess.id == payload.mess_id))
        mess = mess_result.scalar_one_or_none()
        if mess is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mess not found")
        if mess.hostel_id != hostel.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected mess does not belong to this room's hostel",
            )
        mess_id = mess.id

    lease = Lease(
        room_id=room.id,
        mess_id=mess_id,
        start_date=payload.start_date,
        end_date=payload.end_date,
        monthly_rent=payload.monthly_rent,
        security_deposit=payload.security_deposit,
        status=LeaseStatus.PENDING,
    )
    db.add(lease)
    await db.flush()  # get lease.id without committing yet

    member = LeaseMember(lease_id=lease.id, renter_id=renter.id, joined_at=None)
    db.add(member)

    await db.commit()
    await db.refresh(lease)
    return LeaseOut.model_validate(lease)


@router.patch("/leases/{lease_id}/approve", response_model=LeaseOut)
async def approve_lease(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    """Owner approves a pending booking request: activates the lease and
    stamps joined_at on the requesting renter's membership."""
    owner = await _get_owner_for_user(db, current_user)

    result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room = await _get_room_by_id(db, lease.room_id)
    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")

    if lease.status != LeaseStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Lease is not pending approval (current status: {lease.status})",
        )

    lease.status = LeaseStatus.ACTIVE

    members_result = await db.execute(
        select(LeaseMember).where(LeaseMember.lease_id == lease.id, LeaseMember.joined_at.is_(None))
    )
    now = datetime.now(timezone.utc)
    for member in members_result.scalars().all():
        member.joined_at = now

    await db.commit()
    await db.refresh(lease)
    return LeaseOut.model_validate(lease)


@router.patch("/leases/{lease_id}/reject", response_model=LeaseOut)
async def reject_lease(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    """Owner rejects a pending booking request. The lease is marked
    REJECTED and the tentative lease member row(s) created at request time
    are removed, since membership never actually took effect."""
    owner = await _get_owner_for_user(db, current_user)

    result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room = await _get_room_by_id(db, lease.room_id)
    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")

    if lease.status != LeaseStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Lease is not pending approval (current status: {lease.status})",
        )

    members_result = await db.execute(
        select(LeaseMember).where(LeaseMember.lease_id == lease.id, LeaseMember.joined_at.is_(None))
    )
    for member in members_result.scalars().all():
        await db.delete(member)

    lease.status = LeaseStatus.REJECTED

    await db.commit()
    await db.refresh(lease)
    return LeaseOut.model_validate(lease)


@router.get("/renters/me/leases", response_model=list[LeaseOut])
async def list_my_leases(
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[LeaseOut]:
    """Renter-scoped equivalent of GET /leases: every lease (any status)
    the current renter is/was a member of, most recent first."""
    renter = await _get_renter_for_user(db, current_user)

    result = await db.execute(
        select(Lease)
        .join(LeaseMember, LeaseMember.lease_id == Lease.id)
        .where(LeaseMember.renter_id == renter.id)
        .order_by(Lease.created_at.desc())
    )
    leases = result.scalars().all()
    return [LeaseOut.model_validate(lease) for lease in leases]


@router.get("/leases", response_model=list[LeaseOut])
async def list_owner_leases(
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[LeaseOut]:
    owner = await _get_owner_for_user(db, current_user)

    result = await db.execute(
        select(Lease)
        .join(Room, Lease.room_id == Room.id)
        .join(Hostel, Room.hostel_id == Hostel.id)
        .where(Hostel.owner_id == owner.id)
        .order_by(Lease.created_at.desc())
    )
    leases = result.scalars().all()
    return [LeaseOut.model_validate(lease) for lease in leases]


@router.get("/leases/{lease_id}", response_model=LeaseOut)
async def get_lease(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = result.scalar_one_or_none()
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

    if current_user.role.value == "owner":
        owner = await _get_owner_for_user(db, current_user)
        if hostel.owner_id != owner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")
    elif current_user.role.value == "renter":
        pass

    return LeaseOut.model_validate(lease)


@router.patch("/leases/{lease_id}", response_model=LeaseOut)
async def update_lease(
    lease_id: str,
    payload: LeaseUpdate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    owner = await _get_owner_for_user(db, current_user)

    result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room = await _get_room_by_id(db, lease.room_id)
    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(lease, field, value)

    await db.commit()
    await db.refresh(lease)
    return LeaseOut.model_validate(lease)


@router.patch("/leases/{lease_id}/terminate", response_model=LeaseOut)
async def terminate_lease(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LeaseOut:
    owner = await _get_owner_for_user(db, current_user)

    result = await db.execute(select(Lease).where(Lease.id == lease_id))
    lease = result.scalar_one_or_none()
    if lease is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lease not found")

    room = await _get_room_by_id(db, lease.room_id)
    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this lease")

    lease.status = LeaseStatus.TERMINATED
    await db.commit()
    await db.refresh(lease)
    return LeaseOut.model_validate(lease)