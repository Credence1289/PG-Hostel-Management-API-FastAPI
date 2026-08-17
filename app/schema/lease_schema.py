from pydantic import BaseModel, ConfigDict, Field
from datetime import date, datetime
from typing import Optional
from uuid import UUID
from decimal import Decimal

from app.enum.lease_enum import LeaseStatus

class LeaseCreate(BaseModel):
    start_date:date
    end_date:date
    monthly_rent:Decimal
    security_deposit:Decimal
    mess_id: Optional[UUID] = Field(default=None, description="Mess(Optional).")
    status:Optional[LeaseStatus] = Field(default=None)

    model_config = ConfigDict(
        from_attributes=True
    )

class LeaseUpdate(BaseModel):
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    monthly_rent: Optional[Decimal] = None
    security_deposit: Optional[Decimal] = None
    status: Optional[LeaseStatus] = None

    model_config = ConfigDict(
        from_attributes=True
    )

class LeaseOut(BaseModel):
    id: UUID
    room_id: UUID
    mess_id: Optional[UUID] = None
    start_date: date
    end_date: Optional[date] = None
    monthly_rent: Decimal
    security_deposit: Optional[Decimal] = None
    status: Optional[LeaseStatus]
    created_at: Optional[datetime] = None

    model_config = ConfigDict(
        from_attributes=True
    )

class LeaseMemberCreate(BaseModel):
    renter_id: UUID
    joined_at: Optional[datetime] = None

class LeaseMemberOut(BaseModel):
    id: UUID
    lease_id: UUID
    renter_id: UUID
    joined_at: Optional[datetime] = None
    left_at: Optional[datetime] = None
    
    model_config = ConfigDict(
        from_attributes=True
    )