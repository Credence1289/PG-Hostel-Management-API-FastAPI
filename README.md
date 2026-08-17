# PG Management

A backend API (with a companion React frontend) for managing PG/Hostel operations, built with FastAPI, SQLAlchemy, and PostgreSQL. The system supports two roles — **Owner** and **Renter** — and covers hostel and room management, mess management, lease booking and approval, shared ledgers, and complaint handling.

## Overview

PG Management digitizes the day-to-day operations of running and living in a paying-guest (PG) or hostel accommodation. It solves the problem of coordinating hostel/room listings, tenant bookings, shared expenses, and maintenance requests between two distinct groups of users:

- **Owners** — list and manage hostels, rooms, and mess services, and review/approve or reject booking requests, respond to complaints.
- **Renters** — discover hostels, request to lease a room, track their lease and shared ledger, and raise complaints about their stay.

Owners and renters interact through a shared set of resources: a renter submits a lease request for a room, the owner approves or rejects it, and once active, both the renter (and any lease members) and the owner can view associated data such as lease members and complaints tied to that lease/room. Access to each endpoint is scoped based on ownership (an owner can only manage their own hostels/rooms/leases) or membership (a renter can only see their own leases, ledger entries, and complaints).

## Features

### Authentication
- User registration (`POST /api/v1/auth/register`) with role selection (`owner` or `renter`); a corresponding `Owner` or `Renter` profile row is created automatically based on the selected role.
- Login (`POST /api/v1/auth/login`) with email/password, returning a JWT bearer access token.
- Password hashing via bcrypt and JWT-based authentication (OAuth2 password bearer scheme).
- `GET /api/v1/auth/me` and `GET /api/v1/users/me` return the authenticated user's core details along with their owner and/or renter profile.

### Role-Based Access Control
- Two roles: `owner` and `renter`, enforced via dependency-injected guards (`get_current_user`, `get_current_owner`, `get_current_renter`).
- Owner-only endpoints require a matching `Owner` profile; renter-only endpoints require a matching `Renter` profile.
- Ownership checks ensure owners can only manage hostels, rooms, mess entries, and leases that belong to them, and renters can only access their own leases, ledger entries, and complaints.

### Owner Features
- Manage owner profile (`GET`/`PATCH /api/v1/owners/me`).
- Create, list (all hostels or "my hostels"), update, and delete hostels.
- Create, view, update, and delete rooms within their hostels.
- Create, view, update, and delete mess entries for their hostels.
- Approve or reject pending lease (booking) requests, update lease terms, and terminate active leases.
- View all leases across their hostels and add/remove lease members.
- View and update complaints raised against rooms in their hostels (change status, e.g. mark resolved), and delete complaints.

### Renter Features
- Manage renter profile, including personal details such as permanent address, date of birth, gender, and verification status (`GET`/`PATCH /api/v1/renters/me`).
- Browse all hostels and rooms listed on the platform.
- Submit a lease (booking) request for a room, optionally opting into a mess plan offered by the same hostel.
- View their own leases (`GET /api/v1/renters/me/leases`) and lease membership details.
- Maintain a personal/shared ledger of transactions tied to an active lease (create, view, update, delete entries they added; view entries added by lease roommates for a shared lease).
- Submit, view, and edit (while still pending) complaints about their currently leased room.

### Hostel & Room Management
- Hostels store name, address, city, state, pincode, and contact phone, and are linked to an owner.
- Rooms belong to a hostel and store room number, capacity, monthly rent, security deposit, AC availability, and a status (`AVAILABLE`, `OCCUPIED`, `MAINTENANCE`).
- Room numbers are unique per hostel (enforced at the database level; conflicts return `409 Conflict`).
- Endpoints support full CRUD for hostels and rooms, with public listing endpoints (`GET /api/v1/hostels`, `GET /api/v1/hostels/{hostel_id}/rooms`) usable for discovering hostels/rooms, and owner-scoped listing (`GET /api/v1/hostels/my`).

### Mess Management
- Mess entries belong to a hostel and store name, contact phone, address, cuisine, monthly price, and description.
- Owners can create, list, update, and delete mess entries for their hostels.
- Renters can optionally opt into a hostel's mess plan when submitting a lease request.

### Lease & Ledger Management
- A lease represents a booking for a room, with start/end dates, monthly rent, security deposit, and status (`PENDING`, `ACTIVE`, `REJECTED`, `TERMINATED`, `EXPIRED`).
- Renters create lease requests, which always start as `PENDING`; a room cannot receive a new request while it already has an active lease or another pending request.
- Owners approve (activating the lease and marking the requesting renter's membership as joined) or reject (removing the tentative membership) pending requests.
- Owners can update lease terms and terminate active leases.
- **Lease members** track which renters belong to a lease (for shared rooms), including join/leave timestamps; owners can add additional renters to a lease or mark a member as having left.
- **Ledger** entries record transactions (type, description, amount, date, status) tied to a renter's active lease. A renter can only add entries for their own active lease and can only edit/delete entries they personally created, but all current lease members can view the shared lease ledger.

### Complaint Management
- Renters can submit complaints (description, severity: `low`/`medium`/`high`) against the room tied to their currently active lease.
- Complaints have a status (`Pending`, `In Progress`, `Resolved`, `Rejected`).
- Renters can edit or delete their own complaint only while it is still `Pending`, and cannot change its status themselves.
- Owners can view all complaints filed against rooms in their hostels, update complaint status/details, and delete complaints.
- `GET /api/v1/complaints` returns complaints scoped to the caller's role (a renter's own complaints, or all complaints across an owner's hostels); `GET /api/v1/complaints/me` returns the current renter's complaints directly.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend Framework | FastAPI |
| Language | Python |
| Database | PostgreSQL |
| ORM | SQLAlchemy (async) |
| Migrations | Alembic |
| Validation/Schemas | Pydantic |
| Authentication | JWT (python-jose) with bcrypt password hashing |
| ASGI Server | Uvicorn |
| Frontend | React + TypeScript |
| Frontend Routing | React Router |
| Frontend HTTP Client | Axios |
| Build Tool | Vite |
| Frontend Styling | Tailwind CSS |

## System Architecture

The application follows a straightforward client-server REST architecture: the React frontend communicates with the FastAPI backend over HTTP/JSON, the backend performs authorization and business logic, and persists data to PostgreSQL through SQLAlchemy's async ORM. Database schema changes are managed with Alembic migrations.

```mermaid
graph TD
    A[User - Owner or Renter] --> B[React + TypeScript Frontend - Vite]
    B --> C[FastAPI REST API]
    C --> D[SQLAlchemy Async ORM]
    D --> E[(PostgreSQL Database)]
```

Authentication is stateless, using JWT bearer tokens issued at login and validated on each request via FastAPI dependencies (`get_current_user`, `get_current_owner`, `get_current_renter`).

## Project Structure

```text
PG-Management/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── api.py               # Aggregates all routers
│   │       └── routers/             # auth, users, owners, renters, hostels,
│   │                                # rooms, leases, lease_members,
│   │                                # complaints, ledger, mess
│   ├── core/                        # Config, password hashing, JWT token logic
│   ├── database/                    # Engine, session, declarative base
│   ├── dependencies/                # Auth dependencies (current user/owner/renter)
│   ├── enum/                        # Role, lease, room, complaint, verification enums
│   ├── models/                      # SQLAlchemy models (User, Owner, Renter, Hostel,
│   │                                # Room, Mess, Lease, LeaseMember, Ledger, Complaint)
│   ├── schema/                      # Pydantic request/response schemas
│   └── main.py                      # FastAPI app factory, CORS, router registration
├── alembic/                         # Database migration environment and versions
├── frontend/                        # React + TypeScript + Vite frontend
│   └── src/
│       ├── pages/                   # Landing, Login, Register, Explore, Owner/Renter pages
│       ├── components/              # Layout, PageHeader, ProtectedRoute
│       ├── context/
│       ├── services/
│       └── assets/
├── requirements.txt
├── alembic.ini
└── README.md
```

## API Overview

All backend routes are versioned under `/api/v1`. Interactive API documentation is available at `/docs` (Swagger UI) and `/redoc` once the server is running.

| Area | Prefix |
|---|---|
| Auth | `/api/v1/auth` |
| Users | `/api/v1/users` |
| Owners | `/api/v1/owners` |
| Renters | `/api/v1/renters` |
| Hostels | `/api/v1/hostels` |
| Rooms | `/api/v1/hostels/{hostel_id}/rooms`, `/api/v1/rooms` |
| Leases | `/api/v1/rooms/{room_id}/leases`, `/api/v1/leases` |
| Lease Members | `/api/v1/leases/{lease_id}/members` |
| Ledger | `/api/v1/renters/me/ledger`, `/api/v1/leases/{lease_id}/ledger`, `/api/v1/ledger` |
| Complaints | `/api/v1/complaints` |
| Mess | `/api/v1/hostels/{hostel_id}/mess`, `/api/v1/mess` |

## Getting Started

### Prerequisites
- Python 3.x
- PostgreSQL
- Node.js (for the frontend)

### Backend Setup
```bash
pip install -r requirements.txt
```

Configure the following environment variables (e.g. in a `.env` file at the project root):
- `SECRET_KEY`
- `JWT_ALGORITHM` (defaults to `HS256`)
- `ACCESS_TOKEN_EXPIRE_MIN` (defaults to `1440`)
- `DATABASE_URL`
- `DEBUG` (optional, defaults to `false`)

Run database migrations:
```bash
alembic upgrade head
```

Start the API server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`, with docs at `http://localhost:8000/docs`.

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend dev server runs via Vite (default `http://localhost:5173`), and the backend's CORS configuration allows requests from `http://localhost:3000`, `http://localhost:5173`, and `http://localhost:8000`.

## Credits

This project was developed as part of my internship at **Talking Crooks Pvt. Ltd.**

**Developer:** Vinayak Dewoolkar

The project was designed and implemented using technologies including FastAPI, PostgreSQL, SQLAlchemy, Alembic, Redis, and Docker.
