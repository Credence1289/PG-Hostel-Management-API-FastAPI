import uuid
from datetime import datetime, date
from typing import Optional, List, TYPE_CHECKING

from sqlalchemy import String, Text, Date, ForeignKey, DateTime, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.enum.verification_enum import VerificationStatus

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.lease_member import LeaseMember
    from app.models.complaint import Complaint
    from app.models.ledger import Ledger


class Renter(Base):
    __tablename__ = "renters"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    phone: Mapped[Optional[str]] = mapped_column(String(20))
    permanent_address: Mapped[Optional[str]] = mapped_column(Text)
    date_of_birth: Mapped[Optional[date]] = mapped_column(Date)
    gender: Mapped[Optional[str]] = mapped_column(String(20))
    verification_status: Mapped[Optional[VerificationStatus]] = mapped_column(
        String(30)
    )
    created_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="renter")
    lease_members: Mapped[List["LeaseMember"]] = relationship(
        back_populates="renter", cascade="all, delete-orphan"
    )
    complaints: Mapped[List["Complaint"]] = relationship(
        back_populates="renter", cascade="all, delete-orphan"
    )
    ledger_entries: Mapped[List["Ledger"]] = relationship(
        back_populates="renter", cascade="all, delete-orphan"
    )