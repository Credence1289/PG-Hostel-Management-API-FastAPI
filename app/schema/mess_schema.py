from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID



class MessCreate(BaseModel):
    name:str
    phone:str
    address: str
    cuisine: Optional[str]
    monthly_price: Decimal = Field(default=None, ge=0)
    description: Optional[str] = None


class MessUpdate(BaseModel):
    name: Optional[str] 
    phone: Optional[str] 
    address: Optional[str] 
    cuisine: Optional[str] 
    monthly_price: Optional[Decimal] 
    description: Optional[str] 


class MessOut(BaseModel):
    id: UUID
    hostel_id: UUID
    name: str
    contact_phone: str
    address: str
    cuisine: str
    monthly_price: Decimal

    model_config = ConfigDict(from_attributes=True)