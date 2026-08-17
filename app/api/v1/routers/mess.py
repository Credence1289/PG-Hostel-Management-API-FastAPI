from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_owner
from app.models.hostel import Hostel
from app.models.mess import Mess
from app.models.owner import Owner
from app.models.user import User
from app.schema.mess_schema import MessCreate, MessOut, MessUpdate

router = APIRouter(prefix="/api/v1", tags=["mess"])


async def _get_owner_for_user(db: AsyncSession, user: User) -> Owner:
    result = await db.execute(select(Owner).where(Owner.user_id == user.id))
    owner = result.scalar_one_or_none()
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found")
    return owner


@router.post("/hostels/{hostel_id}/mess", status_code=status.HTTP_201_CREATED, response_model=MessOut)
async def create_mess(
    hostel_id: str,
    payload: MessCreate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MessOut:
    owner = await _get_owner_for_user(db, current_user)
    hostel_result = await db.execute(select(Hostel).where(Hostel.id == hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this hostel")

    mess = Mess(
        hostel_id=hostel.id,
        name=payload.name,
        contact_phone=payload.phone,
        address=payload.address,
        cuisine=payload.cuisine,
        monthly_price=payload.monthly_price,
        description=payload.description,
    )
    db.add(mess)
    await db.commit()
    await db.refresh(mess)
    return MessOut.model_validate(mess)


@router.get("/hostels/{hostel_id}/mess", response_model=list[MessOut])
async def list_hostel_mess(hostel_id: str, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Mess).where(Mess.hostel_id == hostel_id))
    entries = result.scalars().all()
    return [MessOut.model_validate(item) for item in entries]


@router.patch("/mess/{mess_id}", response_model=MessOut)
async def update_mess(
    mess_id: str,
    payload: MessUpdate,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MessOut:
    owner = await _get_owner_for_user(db, current_user)
    result = await db.execute(select(Mess).where(Mess.id == mess_id))
    mess = result.scalar_one_or_none()
    if mess is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mess not found")

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == mess.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this mess")

    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "phone":
            mess.contact_phone = value
        else:
            setattr(mess, field, value)

    await db.commit()
    await db.refresh(mess)
    return MessOut.model_validate(mess)


@router.delete("/mess/{mess_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_mess(
    mess_id: str,
    current_user: Annotated[User, Depends(get_current_owner)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    owner = await _get_owner_for_user(db, current_user)
    result = await db.execute(select(Mess).where(Mess.id == mess_id))
    mess = result.scalar_one_or_none()
    if mess is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mess not found")

    hostel_result = await db.execute(select(Hostel).where(Hostel.id == mess.hostel_id))
    hostel = hostel_result.scalar_one_or_none()
    if hostel is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hostel not found")
    if hostel.owner_id != owner.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this mess")

    await db.delete(mess)
    await db.commit()
    return None
