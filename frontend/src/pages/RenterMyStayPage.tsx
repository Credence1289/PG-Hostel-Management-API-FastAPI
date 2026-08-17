// import { useEffect, useState } from 'react'
// import { fetchLeaseMembers, fetchMyLeases, fetchRoom } from '../services/tenantService'
// import type { Lease, LeaseMember, Room } from '../types'

// export function RenterMyStayPage() {
//   const [room, setRoom] = useState<Room | null>(null)
//   const [lease, setLease] = useState<Lease | null>(null)
//   const [members, setMembers] = useState<LeaseMember[]>([])
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     Promise.resolve(fetchMyLeases()).then(async (leases) => {
//       const leaseData = leases.find((entry) => entry.status === 'ACTIVE') || leases.find((entry) => entry.status === 'PENDING') || leases[0]
//       if (!leaseData) return
//       const [roomData, memberData] = await Promise.all([fetchRoom(leaseData.room_id), fetchLeaseMembers(leaseData.id)])
//       setRoom(roomData)
//       setLease(leaseData)
//       setMembers(memberData)
//     }).catch(() => {
//       setRoom(null); setLease(null); setMembers([])
//     }).finally(() => setLoading(false))
//   }, [])

//   return (
//     <div className="space-y-6">
//       <div className="card-surface p-6">
//         <h1 className="text-3xl font-bold text-slate-900">My Stay</h1>
//         {loading ? <p className="mt-2 text-sm text-slate-500">Loading your booking…</p> : lease?.status === 'PENDING' ? <p className="mt-2 text-sm font-medium text-amber-700">Booking request sent — awaiting owner approval.</p> : lease?.status === 'REJECTED' ? <p className="mt-2 text-sm font-medium text-red-700">Your booking request was rejected.</p> : null}
//       </div>
//       <div className="grid gap-6 lg:grid-cols-2">
//         <div className="card-surface p-6">
//           <h2 className="text-xl font-bold text-slate-900">Current hostel</h2>
//           <div className="mt-4 text-slate-600">Hostel details will appear here when connected to your active lease.</div>
//         </div>
//         <div className="card-surface p-6">
//           <h2 className="text-xl font-bold text-slate-900">Current room</h2>
//           {room ? (
//             <div className="mt-4 space-y-2 text-sm text-slate-600">
//               <div className="flex justify-between"><span>Number</span><span className="font-semibold text-slate-900">{room.room_number}</span></div>
//               <div className="flex justify-between"><span>Capacity</span><span className="font-semibold text-slate-900">{room.capacity}</span></div>
//               <div className="flex justify-between"><span>Rent</span><span className="font-semibold text-slate-900">₹{Number(room.monthly_rent).toLocaleString()}</span></div>
//               <div className="flex justify-between"><span>Status</span><span className="font-semibold text-slate-900">{room.status}</span></div>
//             </div>
//           ) : <p className="mt-4 text-sm text-slate-500">No active room assigned.</p>}
//         </div>
//       </div>

//       <div className="grid gap-6 lg:grid-cols-2">
//         <div className="card-surface p-6">
//           <h2 className="text-xl font-bold text-slate-900">Lease</h2>
//           {lease ? (
//             <div className="mt-4 space-y-2 text-sm text-slate-600">
//               <div className="flex justify-between"><span>Start date</span><span className="font-semibold text-slate-900">{lease.start_date}</span></div>
//               <div className="flex justify-between"><span>End date</span><span className="font-semibold text-slate-900">{lease.end_date || 'N/A'}</span></div>
//               <div className="flex justify-between"><span>Status</span><LeaseStatusBadge status={lease.status} /></div>
//             </div>
//           ) : <p className="mt-4 text-sm text-slate-500">No active lease found.</p>}
//         </div>
//         <div className="card-surface p-6">
//           <h2 className="text-xl font-bold text-slate-900">Lease members</h2>
//           {members.length === 0 ? <p className="mt-4 text-sm text-slate-500">No other members listed.</p> : members.map((member) => (
//             <div key={member.id} className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">Renter ID: {member.renter_id}</div>
//           ))}
//         </div>
//       </div>
//     </div>
//   )
// }

// function LeaseStatusBadge({ status }: { status?: Lease['status'] }) {
//   const value = status || 'ACTIVE'
//   const styles = { PENDING: 'bg-amber-100 text-amber-800', ACTIVE: 'bg-emerald-100 text-emerald-700', REJECTED: 'bg-red-100 text-red-700', TERMINATED: 'bg-slate-200 text-slate-700', EXPIRED: 'bg-violet-100 text-violet-700' }
//   const labels = { PENDING: 'Pending Approval', ACTIVE: 'Active', REJECTED: 'Rejected', TERMINATED: 'Terminated', EXPIRED: 'Expired' }
//   return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[value]}`}>{labels[value]}</span>
// }
import { useEffect, useState } from 'react'
import { http } from '../services/api'
import type { Lease, LeaseMember, LeaseStatus, Room } from '../types'

const STATUS_STYLES: Record<LeaseStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  TERMINATED: 'bg-slate-200 text-slate-700',
  EXPIRED: 'bg-slate-200 text-slate-700',
}

const STATUS_LABELS: Record<LeaseStatus, string> = {
  PENDING: 'Pending Approval',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  TERMINATED: 'Terminated',
  EXPIRED: 'Expired',
}

export function RenterMyStayPage() {
  const [room, setRoom] = useState<Room | null>(null)
  const [lease, setLease] = useState<Lease | null>(null)
  const [members, setMembers] = useState<LeaseMember[]>([])

  useEffect(() => {
    Promise.all([
      http.get<Room>('/rooms/2fda5d0d-6b86-4bb1-aefc-0a9fa9f8d8bf'),
      http.get<Lease>('/leases/3d32f8e9-9d0b-4eea-b3d7-6f1a14e75d9b'),
      http.get<LeaseMember[]>('/leases/3d32f8e9-9d0b-4eea-b3d7-6f1a14e75d9b/members'),
    ]).then(([roomRes, leaseRes, memberRes]) => {
      setRoom(roomRes.data)
      setLease(leaseRes.data)
      setMembers(memberRes.data)
    }).catch(() => {
      setRoom(null)
      setLease(null)
      setMembers([])
    })
  }, [])

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <h1 className="text-3xl font-bold text-slate-900">My Stay</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="text-xl font-bold text-slate-900">Current hostel</h2>
          <div className="mt-4 text-slate-600">Hostel details will appear here when connected to your active lease.</div>
        </div>
        <div className="card-surface p-6">
          <h2 className="text-xl font-bold text-slate-900">Current room</h2>
          {room ? (
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Number</span><span className="font-semibold text-slate-900">{room.room_number}</span></div>
              <div className="flex justify-between"><span>Capacity</span><span className="font-semibold text-slate-900">{room.capacity}</span></div>
              <div className="flex justify-between"><span>Rent</span><span className="font-semibold text-slate-900">₹{Number(room.monthly_rent).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Status</span><span className="font-semibold text-slate-900">{room.status}</span></div>
            </div>
          ) : <p className="mt-4 text-sm text-slate-500">No active room assigned.</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="text-xl font-bold text-slate-900">Lease</h2>
          {lease ? (
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Start date</span><span className="font-semibold text-slate-900">{lease.start_date}</span></div>
              <div className="flex justify-between"><span>End date</span><span className="font-semibold text-slate-900">{lease.end_date || 'N/A'}</span></div>
              <div className="flex justify-between">
                <span>Status</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[lease.status || 'ACTIVE']}`}>
                  {STATUS_LABELS[lease.status || 'ACTIVE']}
                </span>
              </div>
            </div>
          ) : <p className="mt-4 text-sm text-slate-500">No active lease found.</p>}
        </div>
        <div className="card-surface p-6">
          <h2 className="text-xl font-bold text-slate-900">Lease members</h2>
          {members.length === 0 ? <p className="mt-4 text-sm text-slate-500">No other members listed.</p> : members.map((member) => (
            <div key={member.id} className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">Renter ID: {member.renter_id}</div>
          ))}
        </div>
      </div>
    </div>
  )
}