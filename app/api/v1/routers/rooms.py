from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner, get_current_user
from app.models.hostel import Hostel
from app.models.owner import Owner
from app.models.room import Room
from app.models.user import User
from app.schema.room_schema import RoomCreate, RoomOut, RoomUpdate

router = APIRouter(prefix="/api/v1", tags=["rooms"])


async def _get_owner_for_user(db: AsyncSession, current_user: User) -> Owner:
    owner_result = await db.execute(select(Owner).where(Owner.user_id == current_user.id))
    owner = owner_result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")
    return owner


async def _get_room_and_authorize(db: AsyncSession, room_id: str, owner: Owner) -> Room:
    room_result = await db.execute(select(Room).where(Room.id == room_id))
    room = room_result.scalar_one_or_none()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this room")
    return room

#Adding new rooms into respective hostels 
@router.post("/hostels/{hostel_id}/rooms", status_code=status.HTTP_201_CREATED, response_model=RoomOut)
async def create_room(
    hostel_id: str,
    payload: RoomCreate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RoomOut:
    owner = await _get_owner_for_user(db, current_user)

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this hostel")

    room = Room(
        hostel_id=hostel.id,
        room_number=payload.room_number,
        capacity=payload.capacity,
        monthly_rent=payload.monthly_rent,
        security_deposit=payload.security_deposit,
        ac_available=payload.ac_available,
        status=payload.status,
    )
    db.add(room)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Room number already exists in this hostel")
    await db.refresh(room)

    return RoomOut.model_validate(room)

#fetching rooms in the hostel
@router.get("/hostels/{hostel_id}/rooms", response_model=list[RoomOut])
async def list_rooms_for_hostel(hostel_id: str, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Room).where(Room.hostel_id == hostel_id).order_by(Room.room_number))
    rooms = result.scalars().all()
    return [RoomOut.model_validate(room) for room in rooms]


@router.get("/rooms/{room_id}", response_model=RoomOut)
async def get_room(
    room_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RoomOut:
    result = await db.execute(select(Room).where(Room.id == room_id))
    room = result.scalar_one_or_none()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == room.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")

    if current_user.role == "owner":
        owner_result = await db.execute(select(Owner).where(Owner.user_id == current_user.id))
        owner = owner_result.scalar_one_or_none()
        if owner is None or hostel.owner_id != owner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this room")
    elif current_user.role == "renter":
        pass

    return RoomOut.model_validate(room)


@router.patch("/rooms/{room_id}", response_model=RoomOut)
async def update_room(
    room_id: str,
    payload: RoomUpdate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RoomOut:
    owner = await _get_owner_for_user(db, current_user)
    room = await _get_room_and_authorize(db, room_id, owner)

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(room, field, value)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Room number already exists in this hostel")
    await db.refresh(room)

    return RoomOut.model_validate(room)


@router.delete("/rooms/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_room(
    room_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    owner = await _get_owner_for_user(db, current_user)
    room = await _get_room_and_authorize(db, room_id, owner)
    await db.delete(room)
    await db.commit()
    return None
