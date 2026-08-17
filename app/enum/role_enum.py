from enum import Enum

class Role(str, Enum):
    OWNER = "owner"
    RENTER = "renter"