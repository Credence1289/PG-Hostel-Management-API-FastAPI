from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.dependencies.auth import get_current_renter
from app.models.ledger import Ledger
from app.models.lease import Lease
from app.models.lease_member import LeaseMember
from app.models.renter import Renter
from app.models.user import User
from app.schema.ledger_schema import LedgerCreate, LedgerOut, LedgerUpdate

router = APIRouter(prefix="/api/v1", tags=["ledger"])


async def _get_renter_for_user(db: AsyncSession, current_user: User) -> Renter:
    result = await db.execute(select(Renter).where(Renter.user_id == current_user.id))
    renter = result.scalar_one_or_none()
    if renter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Renter profile not found")
    return renter


@router.get("/renters/me/ledger", response_model=list[LedgerOut])
async def get_my_ledger(
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    renter = await _get_renter_for_user(db, current_user)
    result = await db.execute(select(Ledger).where(Ledger.renter_id == renter.id).order_by(Ledger.transaction_date.desc()))
    entries = result.scalars().all()
    return [LedgerOut.model_validate(item) for item in entries]


@router.get("/renters/{renter_id}/ledger", response_model=list[LedgerOut])
async def get_renter_ledger(
    renter_id: str,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    renter = await _get_renter_for_user(db, current_user)
    if str(renter.id) != renter_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this ledger entry")

    result = await db.execute(select(Ledger).where(Ledger.renter_id == renter.id).order_by(Ledger.transaction_date.desc()))
    entries = result.scalars().all()
    return [LedgerOut.model_validate(item) for item in entries]


@router.get("/leases/{lease_id}/ledger", response_model=list[LedgerOut])
async def get_lease_ledger(
    lease_id: str,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Shared ledger for a lease - like a household diary. Visible to any
    roommate (current or past member of the lease), and shows entries added
    by every roommate, not just the requester."""
    renter = await _get_renter_for_user(db, current_user)

    membership_result = await db.execute(
        select(LeaseMember).where(LeaseMember.lease_id == lease_id, LeaseMember.renter_id == renter.id)
    )
    if membership_result.scalar_one_or_none() is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this lease's ledger")

    result = await db.execute(select(Ledger).where(Ledger.lease_id == lease_id).order_by(Ledger.transaction_date.desc()))
    entries = result.scalars().all()
    return [LedgerOut.model_validate(item) for item in entries]


@router.post("/renters/me/ledger", status_code=status.HTTP_201_CREATED, response_model=LedgerOut)
async def create_ledger_entry(
    payload: LedgerCreate,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LedgerOut:
    renter = await _get_renter_for_user(db, current_user)

    membership_result = await db.execute(
        select(LeaseMember)
        .join(Lease, LeaseMember.lease_id == Lease.id)
        .where(
            LeaseMember.renter_id == renter.id,
            LeaseMember.left_at.is_(None),
            Lease.status == "ACTIVE",
        )
    )
    active_membership = membership_result.scalars().first()
    if active_membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only add ledger entries for your active lease",
        )
    if payload.lease_id is not None and payload.lease_id != active_membership.lease_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only add ledger entries for your active lease")

    entry = Ledger(
        renter_id=renter.id,
        lease_id=active_membership.lease_id,
        transaction_type=payload.transaction_type,
        description=payload.description,
        amount=payload.amount,
        transaction_date=payload.transaction_date,
        status=payload.status,
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return LedgerOut.model_validate(entry)


@router.get("/ledger/{ledger_id}", response_model=LedgerOut)
async def get_ledger_entry(
    ledger_id: str,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LedgerOut:
    renter = await _get_renter_for_user(db, current_user)
    result = await db.execute(select(Ledger).where(Ledger.id == ledger_id))
    entry = result.scalar_one_or_none()
    if entry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ledger entry not found")
    if entry.renter_id != renter.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this ledger entry")
    return LedgerOut.model_validate(entry)


@router.patch("/ledger/{ledger_id}", response_model=LedgerOut)
async def update_ledger_entry(
    ledger_id: str,
    payload: LedgerUpdate,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LedgerOut:
    """A renter may only edit the diary entries they personally logged -
    not entries their roommates added, even though everyone can read them."""
    renter = await _get_renter_for_user(db, current_user)
    result = await db.execute(select(Ledger).where(Ledger.id == ledger_id))
    entry = result.scalar_one_or_none()
    if entry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ledger entry not found")
    if entry.renter_id != renter.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit ledger entries you added")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(entry, field, value)

    await db.commit()
    await db.refresh(entry)
    return LedgerOut.model_validate(entry)


@router.delete("/ledger/{ledger_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_ledger_entry(
    ledger_id: str,
    current_user: Annotated[User, Depends(get_current_renter)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    renter = await _get_renter_for_user(db, current_user)
    result = await db.execute(select(Ledger).where(Ledger.id == ledger_id))
    entry = result.scalar_one_or_none()
    if entry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ledger entry not found")
    if entry.renter_id != renter.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only delete ledger entries you added")

    await db.delete(entry)
    await db.commit()