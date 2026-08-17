from fastapi import APIRouter

from app.api.v1.routers import auth, complaints, hostels, ledger, lease_members, leases, mess, owners, renters, rooms, users

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(owners.router)
api_router.include_router(renters.router)
api_router.include_router(hostels.router)
api_router.include_router(rooms.router)
api_router.include_router(leases.router)
api_router.include_router(lease_members.router)
api_router.include_router(complaints.router)
api_router.include_router(ledger.router)
api_router.include_router(mess.router)