export type Role = 'owner' | 'renter'

export interface UserProfile {
  id: string
  role: Role
  phone: string
  email: string
  created_at: string
}

export interface OwnerProfile {
  id: string
  user_id: string
  name: string
  phone?: string | null
  email: string
  created_at: string
}

export interface RenterProfile {
  id: string
  user_id: string
  full_name: string
  phone: string
  permanent_address?: string | null
  date_of_birth?: string | null
  gender?: string | null
  verification_status?: string | null
  created_at: string
}

export interface MeResponse {
  user: UserProfile
  owner?: OwnerProfile | null
  renter?: RenterProfile | null
}

export interface Hostel {
  id: string
  owner_id: string
  name: string
  address: string
  city?: string | null
  state?: string | null
  pincode?: string | null
  phone?: string | null
  created_at?: string | null
}

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE'

export interface Room {
  id: string
  hostel_id: string
  room_number: string
  capacity: number
  monthly_rent: number | string
  security_deposit?: number | string | null
  ac_available?: boolean | null
  status?: RoomStatus | null
  created_at?: string | null
}

export interface Mess {
  id: string
  hostel_id: string
  name: string
  contact_phone: string
  address: string
  cuisine?: string | null
  monthly_price: number | string
  description?: string | null
}

export interface Complaint {
  id: string
  renter_id: string
  room_id: string
  description: string
  severity: 'low' | 'medium' | 'high'
  status?: 'Pending' | 'In Progress' | 'Resolved' | 'Rejected' | null
  created_at: string
}

export type LeaseStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'TERMINATED' | 'EXPIRED'

export interface Lease {
  id: string
  room_id: string
  mess_id?: string | null
  start_date: string
  end_date?: string | null
  monthly_rent: number | string
  security_deposit?: number | string | null
  status?: LeaseStatus | null
  created_at?: string | null
}

export interface LeaseMember {
  id: string
  lease_id: string
  renter_id: string
  joined_at?: string | null
  left_at?: string | null
}

export interface LedgerEntry {
  id: string
  renter_id: string
  lease_id: string
  transaction_type: string
  description?: string | null
  amount: number | string
  transaction_date: string
  status: string
  created_at: string
  updated_at: string
}

export interface AuthTokens {
  access_token: string
  token_type: string
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  full_name: string
  phone: string
  role: Role
  email: string
  password: string
}