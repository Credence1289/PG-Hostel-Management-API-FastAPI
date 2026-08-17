from pydantic import BaseModel, field_validator, ConfigDict,EmailStr
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.schema.owner_schema import OwnerProfileOut
from app.schema.renter_schema import RenterProfileOut
from app.enum.role_enum import Role as role

class UserIn(BaseModel):
    full_name:str
    phone: str
    role:role
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain at least one digit")
        if not any(char.isupper() for char in value):
            raise ValueError("Password must contain at least one uppercase letter")
        if not any(char.islower() for char in value):
            raise ValueError("Password must contain at least one lowercase letter")
        return value

class UserOut(BaseModel):
    id:UUID
    role:role
    phone: str
    email: EmailStr
    created_at:datetime

    model_config = ConfigDict(
        from_attributes=True,
    )

class LoginReq(BaseModel):
    email: str
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

    model_config = ConfigDict(
        from_attributes=True,
    )

class MeResponse(BaseModel):
    user: UserOut
    owner: Optional[OwnerProfileOut] = None
    renter: Optional[RenterProfileOut] = None