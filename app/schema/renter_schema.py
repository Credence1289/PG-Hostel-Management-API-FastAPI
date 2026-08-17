from datetime import date, datetime
from typing import Optional
from uuid import UUID

from app.enum.verification_enum import VerificationStatus

from pydantic import BaseModel, ConfigDict, EmailStr

class RenterProfileOut(BaseModel):
    id: UUID
    user_id: UUID
    full_name: str
    phone: str
    permanent_address: Optional[str]
    date_of_birth: Optional[date] = None
    gender: Optional[str]
    verification_status: Optional[VerificationStatus]
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
        )

class RenterProfileUpdate(BaseModel):
    full_name: str
    phone: str
    permanent_address: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    verification_status: Optional[VerificationStatus]

    model_config = ConfigDict(
        from_attributes=True
    )

