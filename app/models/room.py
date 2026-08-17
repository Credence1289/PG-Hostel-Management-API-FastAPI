import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional, List, TYPE_CHECKING

from sqlalchemy import String, Boolean, Numeric, ForeignKey, DateTime, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.enum.room_enum import RoomStatus

if TYPE_CHECKING:
    from app.models.hostel import Hostel
    from app.models.lease import Lease
    from app.models.complaint import Complaint


class Room(Base):
    __tablename__ = "rooms"
    __table_args__ = (
        UniqueConstraint("hostel_id", "room_number", name="uq_room_hostel_number"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    hostel_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("hostels.id", ondelete="CASCADE"), nullable=False
    )
    room_number: Mapped[str] = mapped_column(String(20), nullable=False)
    capacity: Mapped[int] = mapped_column(nullable=False)
    monthly_rent: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    security_deposit: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    ac_available: Mapped[Optional[bool]] = mapped_column(Boolean)
    status: Mapped[Optional[RoomStatus]] = mapped_column(String(30))
    created_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    hostel: Mapped["Hostel"] = relationship(back_populates="rooms")
    leases: Mapped[List["Lease"]] = relationship(
        back_populates="room", cascade="all, delete-orphan"
    )
    complaints: Mapped[List["Complaint"]] = relationship(
        back_populates="room", cascade="all, delete-orphan"
    )