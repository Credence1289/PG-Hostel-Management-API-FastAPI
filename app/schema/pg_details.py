from pydantic import BaseModel, ConfigDict
from uuid import UUID

class HostelSummary(BaseModel):
    id: UUID
    name: str
    address: str
    city: str
    state: str

    model_config = ConfigDict(from_attributes=True)


class OwnerSummary(BaseModel):
    id: UUID
    full_name: str
    phone: str | None = None

    model_config = ConfigDict(from_attributes=True)


class RoomDetailOut(BaseModel):
    id: UUID
    hostel_id: UUID
    room_number: str
    capacity: int
    monthly_rent: float
    security_deposit: float | None = None
    ac_available: bool | None = None
    status: str | None = None
    hostel: HostelSummary
    owner: OwnerSummary

    model_config = ConfigDict(from_attributes=True)