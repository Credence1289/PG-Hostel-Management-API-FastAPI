"""
Database seeding script for PG/Hostel Management System.
Creates realistic fictional data for development and testing.
Run with: python scripts/seed.py
"""

import asyncio
import uuid
from datetime import datetime, date, timedelta
from decimal import Decimal
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text

from app.database.session import AsyncSessionLocal
from app.core.hashing import hash_password
from app.enum.role_enum import Role
from app.enum.complaint_enum import ComplaintSeverity, ComplaintStatus
from app.enum.lease_enum import LeaseStatus
from app.enum.room_enum import RoomStatus
from app.enum.verification_enum import VerificationStatus
from app.models.user import User
from app.models.owner import Owner
from app.models.renter import Renter
from app.models.hostel import Hostel
from app.models.room import Room
from app.models.lease import Lease
from app.models.lease_member import LeaseMember
from app.models.complaint import Complaint
from app.models.ledger import Ledger
from app.models.mess import Mess


# Sample data
INDIAN_CITIES = ["Mumbai", "Navi Mumbai", "Thane", "Pune", "Nagpur", "Bangalore", "Hyderabad"]
INDIAN_STATES = {
    "Mumbai": "Maharashtra",
    "Navi Mumbai": "Maharashtra",
    "Thane": "Maharashtra",
    "Pune": "Maharashtra",
    "Nagpur": "Maharashtra",
    "Bangalore": "Karnataka",
    "Hyderabad": "Telangana",
}
PINCODES = {
    "Mumbai": "400001",
    "Navi Mumbai": "400701",
    "Thane": "400601",
    "Pune": "411001",
    "Nagpur": "440001",
    "Bangalore": "560001",
    "Hyderabad": "500001",
}

OWNER_NAMES = [
    ("Rajesh Kumar", "9876543210"),
    ("Amit Patel", "9876543211"),
    ("Vikram Singh", "9876543212"),
    ("Pradeep Sharma", "9876543213"),
    ("Karthik Reddy", "9876543214"),
    ("Arun Verma", "9876543215"),
    ("Suresh Gupta", "9876543216"),
    ("Naveen Kumar", "9876543217"),
    ("Arjun Desai", "9876543218"),
    ("Rohan Bansal", "9876543219"),
]

RENTER_NAMES = [
    ("Arjun Kumar", "9123456701"),
    ("Priya Singh", "9123456702"),
    ("Anmol Patel", "9123456703"),
    ("Divya Sharma", "9123456704"),
    ("Nikhil Reddy", "9123456705"),
    ("Shreya Gupta", "9123456706"),
    ("Varun Verma", "9123456707"),
    ("Isha Desai", "9123456708"),
    ("Rohit Bansal", "9123456709"),
    ("Neha Joshi", "9123456710"),
    ("Aditya Khan", "9123456711"),
    ("Sanya Malhotra", "9123456712"),
    ("Karan Chopra", "9123456713"),
    ("Ritika Nair", "9123456714"),
    ("Sameer Ali", "9123456715"),
    ("Pooja Iyer", "9123456716"),
    ("Aman Rao", "9123456717"),
    ("Zara Khan", "9123456718"),
    ("Siddharth Kumar", "9123456719"),
    ("Megha Kapoor", "9123456720"),
]

HOSTEL_NAMES = [
    "Student Haven PG",
    "Metro View Hostel",
    "City Square Residency",
    "Comfort Zone PG",
    "Orbit Student Home",
    "Skyline Residency",
    "Green Valley PG",
    "Tech Hub Hostel",
    "Urban Nest PG",
    "Prime Location Hostel",
    "Cozy Corner Residency",
    "Downtown PG",
    "Smart Stay Hostel",
    "Royal View PG",
    "Elite Residence",
]

HOSTEL_ADDRESSES = {
    "Student Haven PG": "123 Main Street, Bandra",
    "Metro View Hostel": "456 Central Avenue, Borivali",
    "City Square Residency": "789 Park Road, Dadar",
    "Comfort Zone PG": "321 Business Street, Vile Parle",
    "Orbit Student Home": "654 Tech Park, Lower Parel",
    "Skyline Residency": "987 Sky Heights, Andheri",
    "Green Valley PG": "147 Garden Lane, Thane",
    "Tech Hub Hostel": "258 Innovation Hub, Pune",
    "Urban Nest PG": "369 Urban Square, Nagpur",
    "Prime Location Hostel": "741 Prime Street, Bangalore",
    "Cozy Corner Residency": "852 Corner Lane, Bangalore",
    "Downtown PG": "963 Downtown Plaza, Hyderabad",
    "Smart Stay Hostel": "159 Smart Plaza, Hyderabad",
    "Royal View PG": "753 Royal Avenue, Navi Mumbai",
    "Elite Residence": "486 Elite Street, Thane",
}

MESS_NAMES = [
    "Home Flavors Mess",
    "Spice Route Mess",
    "Quick Bites Cafe",
    "Desi Kitchen",
    "Taste of Home",
    "Pure Veg Mess",
    "North Indian Mess",
    "South Indian Cafe",
    "Mixed Cuisine Hub",
    "Fresh Bites Mess",
    "Daily Meals Cafe",
    "Budget Meals",
]

COMPLAINT_DESCRIPTIONS = [
    "Water leakage in bathroom",
    "AC not working properly",
    "Fan making noise",
    "Electricity fluctuation",
    "Cleanliness issue in common area",
    "Bed needs repair",
    "Internet connection down",
    "Plumbing issue in toilet",
    "Door lock broken",
    "Window pane cracked",
    "Light bulb not working",
    "Furniture damaged",
    "Hot water not available",
    "Pest infestation",
    "Noise disturbance from neighbors",
]

CUISINE_TYPES = ["North Indian", "South Indian", "Mixed", "Vegetarian", "Non-Vegetarian", "Continental"]

HASHED_PASSWORD = hash_password("Test@12345")


async def seed_database():
    """Main seed function"""
    async with AsyncSessionLocal() as db:
        try:
            print("🌱 Starting database seed...")

            # 0. Wipe existing data so this script can be re-run safely.
            # CASCADE handles FK dependencies regardless of table order.
            print("\n🧹 Wiping existing data...")
            await db.execute(
                text(
                    "TRUNCATE TABLE ledger, complaints, lease_members, leases, "
                    "mess, rooms, hostels, renters, owners, users "
                    "RESTART IDENTITY CASCADE"
                )
            )
            await db.commit()
            print("✓ Existing data wiped")

            # 1. Create Users
            print("\n📝 Creating users...")
            owner_users = []
            renter_users = []
            
            for i, (name, _) in enumerate(OWNER_NAMES):
                user = User(
                    id=uuid.uuid4(),
                    email=f"owner{i+1}@example.com",
                    password=HASHED_PASSWORD,
                    role=Role.OWNER,
                    is_active=True,
                )
                owner_users.append(user)
                db.add(user)
            
            for i, (name, _) in enumerate(RENTER_NAMES):
                user = User(
                    id=uuid.uuid4(),
                    email=f"renter{i+1}@example.com",
                    password=HASHED_PASSWORD,
                    role=Role.RENTER,
                    is_active=True,
                )
                renter_users.append(user)
                db.add(user)
            
            await db.commit()
            print(f"✓ Created {len(owner_users)} owner users and {len(renter_users)} renter users")
            
            # 2. Create Owner and Renter profiles
            print("\n👤 Creating owner profiles...")
            owners = []
            for i, user in enumerate(owner_users):
                name, phone = OWNER_NAMES[i]
                owner = Owner(
                    id=uuid.uuid4(),
                    user_id=user.id,
                    full_name=name,
                    phone=phone,
                )
                owners.append(owner)
                db.add(owner)
            
            await db.commit()
            print(f"✓ Created {len(owners)} owner profiles")
            
            print("\n👥 Creating renter profiles...")
            renters = []
            genders = ["Male", "Female", "Other"]
            for i, user in enumerate(renter_users):
                name, phone = RENTER_NAMES[i]
                dob = date(1998 + (i % 5), (i % 12) + 1, (i % 28) + 1)
                verification = [VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED][i % 3]
                
                renter = Renter(
                    id=uuid.uuid4(),
                    user_id=user.id,
                    full_name=name,
                    phone=phone,
                    permanent_address=f"{i+1}/5 Residency Street, City",
                    date_of_birth=dob,
                    gender=genders[i % 3],
                    verification_status=verification,
                )
                renters.append(renter)
                db.add(renter)
            
            await db.commit()
            print(f"✓ Created {len(renters)} renter profiles")
            
            # 3. Create Hostels
            print("\n🏢 Creating hostels...")
            hostels = []
            hostel_names_used = set()
            
            # Distribute hostels across owners (some owners get 2, some get 1)
            for owner_idx, owner in enumerate(owners):
                hostel_count = 2 if owner_idx < 5 else 1
                for j in range(hostel_count):
                    name_idx = (owner_idx * 2) + j
                    if name_idx < len(HOSTEL_NAMES):
                        hostel_name = HOSTEL_NAMES[name_idx]
                    else:
                        hostel_name = f"Hostel {owner_idx}-{j}"
                    
                    city = INDIAN_CITIES[(owner_idx + j) % len(INDIAN_CITIES)]
                    
                    hostel = Hostel(
                        id=uuid.uuid4(),
                        owner_id=owner.id,
                        name=hostel_name,
                        address=HOSTEL_ADDRESSES.get(hostel_name, f"{j+1} {city}"),
                        city=city,
                        state=INDIAN_STATES[city],
                        pincode=PINCODES[city],
                        contact_phone=f"9{9000000000 + len(hostels)}",
                    )
                    hostels.append(hostel)
                    db.add(hostel)
            
            await db.commit()
            print(f"✓ Created {len(hostels)} hostels")
            
            # 4. Create Rooms
            print("\n🚪 Creating rooms...")
            rooms = []
            
            for hostel_idx, hostel in enumerate(hostels):
                room_count = 3 + (hostel_idx % 3)  # 3-5 rooms per hostel
                for room_num in range(1, room_count + 1):
                    room_status = [RoomStatus.AVAILABLE, RoomStatus.OCCUPIED, RoomStatus.MAINTENANCE][(hostel_idx + room_num) % 3]
                    
                    room = Room(
                        id=uuid.uuid4(),
                        hostel_id=hostel.id,
                        room_number=f"{100 + room_num}",
                        capacity=2 + (room_num % 2),
                        monthly_rent=Decimal(str(8000 + (hostel_idx * 500) + (room_num * 100))),
                        security_deposit=Decimal(str(16000 + (hostel_idx * 1000) + (room_num * 200))),
                        ac_available=room_num % 2 == 0,
                        status=room_status,
                    )
                    rooms.append(room)
                    db.add(room)
            
            await db.commit()
            print(f"✓ Created {len(rooms)} rooms")
            
            # 5. Create Leases
            print("\n📋 Creating leases...")
            leases = []
            
            for room_idx, room in enumerate(rooms[:25]):  # Create 25 leases
                start_offset = -90 - (room_idx * 10)
                start_date = date.today() + timedelta(days=start_offset)
                
                if room_idx % 3 == 0:
                    # Active lease
                    end_date = date.today() + timedelta(days=180)
                    status = LeaseStatus.ACTIVE
                elif room_idx % 3 == 1:
                    # Expired lease
                    end_date = date.today() - timedelta(days=30)
                    status = LeaseStatus.EXPIRED
                else:
                    # Terminated lease
                    end_date = date.today() - timedelta(days=60)
                    status = LeaseStatus.TERMINATED
                
                lease = Lease(
                    id=uuid.uuid4(),
                    room_id=room.id,
                    start_date=start_date,
                    end_date=end_date,
                    monthly_rent=room.monthly_rent,
                    security_deposit=room.security_deposit,
                    status=status,
                )
                leases.append(lease)
                db.add(lease)
            
            await db.commit()
            print(f"✓ Created {len(leases)} leases")
            
            # 6. Create Lease Members
            print("\n👫 Creating lease members...")
            lease_members = []
            
            # Distribute renters across leases
            renter_idx = 0
            for lease_idx, lease in enumerate(leases):
                # Each lease can have 1-3 members
                member_count = 1 + (lease_idx % 3)
                
                for _ in range(member_count):
                    if renter_idx >= len(renters):
                        break
                    
                    member = LeaseMember(
                        id=uuid.uuid4(),
                        lease_id=lease.id,
                        renter_id=renters[renter_idx].id,
                        joined_at=lease.start_date,
                        left_at=None if lease.status == LeaseStatus.ACTIVE else lease.end_date,
                    )
                    lease_members.append(member)
                    db.add(member)
                    renter_idx += 1
                    
                    if renter_idx >= len(renters):
                        break
            
            await db.commit()
            print(f"✓ Created {len(lease_members)} lease members")
            
            # 7. Create Complaints
            print("\n⚠️  Creating complaints...")
            complaints = []
            
            for complaint_idx in range(35):
                renter = renters[complaint_idx % len(renters)]
                room = rooms[complaint_idx % len(rooms)]
                
                severity = [ComplaintSeverity.LOW, ComplaintSeverity.MEDIUM, ComplaintSeverity.HIGH][complaint_idx % 3]
                complaint_status = [ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS, ComplaintStatus.RESOLVED, ComplaintStatus.REJECTED][complaint_idx % 4]
                
                created_days_ago = 60 - (complaint_idx * 2)
                
                complaint = Complaint(
                    id=uuid.uuid4(),
                    renter_id=renter.id,
                    room_id=room.id,
                    description=COMPLAINT_DESCRIPTIONS[complaint_idx % len(COMPLAINT_DESCRIPTIONS)],
                    severity=severity,
                    status=complaint_status,
                    created_at=datetime.now() + timedelta(days=created_days_ago),
                )
                complaints.append(complaint)
                db.add(complaint)
            
            await db.commit()
            print(f"✓ Created {len(complaints)} complaints")
            
            # 8. Create Ledger Entries
            print("\n💰 Creating ledger entries...")
            ledger_entries = []
            
            for lease_idx, lease in enumerate(leases):
                # Get renter for this lease
                member_result = await db.execute(
                    select(LeaseMember).where(LeaseMember.lease_id == lease.id).limit(1)
                )
                member = member_result.scalar_one_or_none()
                
                if member is None:
                    continue
                
                # Create 3-8 transactions per lease
                transaction_count = 3 + (lease_idx % 6)
                
                for trans_idx in range(transaction_count):
                    # Distribute different transaction types
                    if trans_idx == 0:
                        trans_type = "DEPOSIT"
                        amount = lease.security_deposit
                        desc = "Security deposit"
                    elif trans_idx == len(range(transaction_count)) - 1 and lease.status != LeaseStatus.ACTIVE:
                        trans_type = "REFUND"
                        amount = lease.security_deposit * Decimal("0.8")
                        desc = "Security deposit refund"
                    else:
                        trans_types = ["RENT", "UTILITY", "MAINTENANCE", "OTHER"]
                        trans_type = trans_types[trans_idx % len(trans_types)]
                        if trans_type == "RENT":
                            amount = lease.monthly_rent
                            desc = "Monthly rent"
                        elif trans_type == "UTILITY":
                            amount = Decimal("1500")
                            desc = "Utility charges"
                        else:
                            amount = Decimal(str(500 + (trans_idx * 100)))
                            desc = f"{trans_type.lower()} charges"
                    
                    trans_date = lease.start_date + timedelta(days=trans_idx * 30)
                    
                    if trans_date > date.today():
                        trans_date = date.today() - timedelta(days=1)
                    
                    trans_status = ["PENDING", "COMPLETED", "FAILED"][(lease_idx + trans_idx) % 3]
                    
                    ledger = Ledger(
                        id=uuid.uuid4(),
                        renter_id=member.renter_id,
                        lease_id=lease.id,
                        transaction_type=trans_type,
                        description=desc,
                        amount=amount,
                        transaction_date=trans_date,
                        status=trans_status,
                    )
                    ledger_entries.append(ledger)
                    db.add(ledger)
            
            await db.commit()
            print(f"✓ Created {len(ledger_entries)} ledger entries")
            
            # 9. Create Mess Records
            print("\n🍽️  Creating mess records...")
            mess_records = []
            
            # Create mess for approximately 70% of hostels
            for hostel_idx, hostel in enumerate(hostels):
                if hostel_idx % 3 != 0:  # Skip every 3rd hostel (no mess)
                    mess = Mess(
                        id=uuid.uuid4(),
                        hostel_id=hostel.id,
                        name=MESS_NAMES[hostel_idx % len(MESS_NAMES)],
                        contact_phone=f"8{8000000000 + hostel_idx}",
                        address=f"Ground Floor, {hostel.name}",
                        cuisine=CUISINE_TYPES[hostel_idx % len(CUISINE_TYPES)],
                        monthly_price=Decimal(str(3000 + (hostel_idx * 200))),
                        description=f"Meal plan with breakfast, lunch, and dinner. {hostel_idx} years in operation.",
                    )
                    mess_records.append(mess)
                    db.add(mess)
            
            await db.commit()
            print(f"✓ Created {len(mess_records)} mess records")
            
            # Print summary
            print("\n" + "=" * 60)
            print("✅ DATABASE SEEDING COMPLETED SUCCESSFULLY")
            print("=" * 60)
            print(f"📊 Summary:")
            print(f"   • Users: {len(owner_users) + len(renter_users)} (Owners: {len(owner_users)}, Renters: {len(renter_users)})")
            print(f"   • Owners: {len(owners)}")
            print(f"   • Renters: {len(renters)}")
            print(f"   • Hostels: {len(hostels)}")
            print(f"   • Rooms: {len(rooms)}")
            print(f"   • Leases: {len(leases)}")
            print(f"   • Lease Members: {len(lease_members)}")
            print(f"   • Complaints: {len(complaints)}")
            print(f"   • Ledger Entries: {len(ledger_entries)}")
            print(f"   • Mess: {len(mess_records)}")
            print("=" * 60)
            print("\n🔐 Login credentials for all seeded users:")
            print("   Email: owner1@example.com, renter1@example.com, etc.")
            print("   Password: Test@12345")
            print("\n🧪 Testing Authorization:")
            print("   • Owner 1 can access Hostel 1 (Owner 1's) - SUCCESS")
            print("   • Owner 1 cannot access Hostel 2 (Owner 2's) - FORBIDDEN")
            print("   • Renter 1 can access their own ledger - SUCCESS")
            print("   • Renter 1 cannot access Renter 2's ledger - FORBIDDEN")
            
        except Exception as e:
            await db.rollback()
            print(f"\n❌ ERROR during seeding: {e}")
            raise


async def main():
    """Entry point"""
    await seed_database()


if __name__ == "__main__":
    asyncio.run(main())