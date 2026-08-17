from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional
from uuid import UUID

from app.enum.complaint_enum import ComplaintSeverity, ComplaintStatus

class ComplaintCreate(BaseModel):
    room_id: Optional[UUID] = None
    description: str 
    severity: ComplaintSeverity
    status: Optional[ComplaintStatus] 


class ComplaintUpdate(BaseModel):
    description: str | None = None
    severity: ComplaintSeverity | None = None
    status: ComplaintStatus | None = None


class ComplaintOut(BaseModel):
    id: UUID
    renter_id: UUID
    room_id: UUID
    description: str
    severity: ComplaintSeverity
    status: Optional[ComplaintStatus]
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
