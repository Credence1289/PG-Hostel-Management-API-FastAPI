from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime
from uuid import UUID
from decimal import Decimal

from app.enum.room_enum import RoomStatus

class RoomCreate(BaseModel):
    room_number: str
    capacity: int = Field(..., gt=0, description="Capacity must be greater than 0")
    monthly_rent: Decimal = Field(..., gt=0)
    security_deposit: Decimal = Field(..., ge=0)
    ac_available: bool
    status: RoomStatus

class RoomUpdate(BaseModel):
    room_number: Optional[str] = None
    capacity: Optional[int] = Field(None, gt=0, description="Capacity must be greater than 0")
    monthly_rent: Optional[Decimal] = Field(None, gt=0)
    security_deposit: Optional[Decimal] = Field(None, ge=0)
    ac_available: Optional[bool] = None
    status: Optional[RoomStatus] = None

class RoomOut(BaseModel):
    id: UUID
    hostel_id: UUID
    room_number: str
    capacity: int
    monthly_rent: Decimal
    security_deposit: Optional[Decimal] = None
    ac_available: Optional[bool] = None
    status: Optional[RoomStatus] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(
        from_attributes=True
    )

class RoomDetailOut(RoomOut):
    hostel: HostelSummary
    owner: OwnerSummary