from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID
from decimal import Decimal

class HostelCreate(BaseModel):
    name:str
    address:str
    city:str
    state:str
    pincode:str
    phone:Optional[str] = None

class HostelUpdate(BaseModel):
    name:Optional[str] = None
    address:Optional[str] = None
    city:Optional[str] = None
    state:Optional[str] = None
    pincode:Optional[str] = None
    phone:Optional[str] = None

class HostelOut(BaseModel):
    id:UUID
    owner_id: UUID
    name:str
    address:str
    city:Optional[str] = None
    state:Optional[str] = None
    pincode:Optional[str] = None
    phone:Optional[str] = None
    created_at:Optional[datetime] = None

    model_config = ConfigDict(
        from_attributes=True
    )