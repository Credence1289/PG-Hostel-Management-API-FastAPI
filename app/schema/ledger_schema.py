from datetime import date, datetime
from decimal import Decimal
from uuid import UUID
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class LedgerCreate(BaseModel):
    lease_id: Optional[UUID] = None
    transaction_type: str = Field(..., max_length=30)
    description: str | None = Field(default=None, max_length=255)
    amount: Decimal = Field(..., gt=0)
    transaction_date: date
    status: str = Field(..., max_length=30)


class LedgerUpdate(BaseModel):
    transaction_type: str | None = Field(default=None, max_length=30)
    description: str | None = Field(default=None, max_length=255)
    amount: Decimal | None = Field(default=None, gt=0)
    transaction_date: date | None = None
    status: str | None = Field(default=None, max_length=30)


class LedgerOut(BaseModel):
    id: UUID
    renter_id: UUID
    lease_id: UUID
    transaction_type: str
    description: str | None
    amount: Decimal
    transaction_date: date
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )