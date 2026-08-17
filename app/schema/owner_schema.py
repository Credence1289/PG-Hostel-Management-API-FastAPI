from pydantic import BaseModel, ConfigDict,EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

class OwnerProfileOut(BaseModel):
    id: UUID
    user_id: UUID
    full_name: str
    phone: Optional[str] = None
    email:EmailStr
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )