// import { useEffect, useState } from 'react'
// import { PageHeader } from '../components/PageHeader'
// import { getErrorMessage } from '../services/api'
// import { approveLease, fetchLeaseMembers, fetchOwnerLeases, rejectLease, terminateLease } from '../services/tenantService'
// import type { Lease, LeaseMember } from '../types'

// export function OwnerLeasesPage() {
//   const [leases, setLeases] = useState<Lease[]>([])
//   const [loading, setLoading] = useState(true)
//   const [memberMap, setMemberMap] = useState<Record<string, LeaseMember[]>>({})
//   const [error, setError] = useState('')
//   const [updatingId, setUpdatingId] = useState<string | null>(null)

//   const load = async () => {
//     try {
//       const ownerLeases = await fetchOwnerLeases()
//       setLeases(ownerLeases)
//       const memberEntries = await Promise.all(ownerLeases.map(async (lease) => [lease.id, await fetchLeaseMembers(lease.id)] as const))
//       setMemberMap(Object.fromEntries(memberEntries))
//     } catch (err) {
//       setError(getErrorMessage(err))
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     void load()
//   }, [])

//   const handleTerminate = async (leaseId: string) => {
//     await updateStatus(leaseId, terminateLease)
//   }

//   const pendingCount = leases.filter((lease) => lease.status === 'PENDING').length
//   const orderedLeases = [...leases].sort((a, b) => Number(b.status === 'PENDING') - Number(a.status === 'PENDING'))

//   const updateStatus = async (leaseId: string, action: (id: string) => Promise<Lease>) => {
//     setError('')
//     setUpdatingId(leaseId)
//     try {
//       await action(leaseId)
//       await load()
//     } catch (err) {
//       setError(getErrorMessage(err))
//     } finally {
//       setUpdatingId(null)
//     }
//   }

//   return (
//     <div>
//       <PageHeader title="Leases" description="Review booking requests, active leases, and members for your hostels." />

//       {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

//       {loading ? (
//         <div className="card-surface p-10 text-center text-slate-600">Loading leases...</div>
//       ) : (
//         <div className="space-y-4">
//           {pendingCount > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">Pending Requests ({pendingCount}) — review these booking requests first.</div>}
//           {leases.length === 0 ? (
//             <div className="card-surface p-10 text-center text-slate-600">No leases found for your hostels.</div>
//           ) : orderedLeases.map((lease) => (
//             <div key={lease.id} className="card-surface p-5">
//               <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
//                 <div>
//                   <div className="text-lg font-semibold text-slate-900">Lease {String(lease.id).slice(0, 8)}</div>
//                   <div className="mt-1 text-sm text-slate-500">Room {String(lease.room_id).slice(0, 8)} • {lease.start_date} to {lease.end_date || 'Open ended'}</div>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-2">
//                   <LeaseStatusBadge status={lease.status} />
//                   {lease.status === 'PENDING' ? <>
//                     <button type="button" disabled={updatingId === lease.id} onClick={() => updateStatus(lease.id, approveLease)} className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Approve</button>
//                     <button type="button" disabled={updatingId === lease.id} onClick={() => updateStatus(lease.id, rejectLease)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button>
//                   </> : lease.status === 'ACTIVE' && <button type="button" disabled={updatingId === lease.id} onClick={() => handleTerminate(lease.id)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Terminate</button>}
//                 </div>
//               </div>

//               <div className="mt-4 grid gap-3 md:grid-cols-3">
//                 <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
//                   <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Monthly rent</div>
//                   <div className="mt-2 text-lg font-bold text-slate-900">₹{Number(lease.monthly_rent).toLocaleString()}</div>
//                 </div>
//                 <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
//                   <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Deposit</div>
//                   <div className="mt-2 text-lg font-bold text-slate-900">₹{Number(lease.security_deposit ?? 0).toLocaleString()}</div>
//                 </div>
//                 <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
//                   <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Members</div>
//                   <div className="mt-2 text-lg font-bold text-slate-900">{(memberMap[lease.id] ?? []).length}</div>
//                 </div>
//               </div>

//               {(memberMap[lease.id] ?? []).length > 0 && (
//                 <div className="mt-4">
//                   <div className="mb-2 text-sm font-semibold text-slate-700">Lease members</div>
//                   <div className="space-y-2">
//                     {(memberMap[lease.id] ?? []).map((member) => (
//                       <div key={member.id} className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
//                         Renter ID: {String(member.renter_id).slice(0, 8)}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }

// function LeaseStatusBadge({ status }: { status?: Lease['status'] }) {
//   const value = status || 'ACTIVE'
//   const styles = {
//     PENDING: 'bg-amber-100 text-amber-800',
//     ACTIVE: 'bg-emerald-100 text-emerald-700',
//     REJECTED: 'bg-red-100 text-red-700',
//     TERMINATED: 'bg-slate-200 text-slate-700',
//     EXPIRED: 'bg-violet-100 text-violet-700',
//   }
//   const labels = { PENDING: 'Pending Approval', ACTIVE: 'Active', REJECTED: 'Rejected', TERMINATED: 'Terminated', EXPIRED: 'Expired' }
//   return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[value]}`}>{labels[value]}</span>
// }
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { approveLease, fetchLeaseMembers, fetchOwnerLeases, rejectLease, terminateLease } from '../services/tenantService'
import { getErrorMessage } from '../services/api'
import type { Lease, LeaseMember, LeaseStatus } from '../types'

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

export function OwnerLeasesPage() {
  const [leases, setLeases] = useState<Lease[]>([])
  const [loading, setLoading] = useState(true)
  const [memberMap, setMemberMap] = useState<Record<string, LeaseMember[]>>({})
  const [error, setError] = useState<string | null>(null)
  const [actioningId, setActioningId] = useState<string | null>(null)

  const load = async () => {
    const ownerLeases = await fetchOwnerLeases()
    setLeases(ownerLeases)

    const memberEntries = await Promise.all(
      ownerLeases.map(async (lease) => [lease.id, await fetchLeaseMembers(lease.id)] as const),
    )
    setMemberMap(Object.fromEntries(memberEntries))
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  const handleTerminate = async (leaseId: string) => {
    await terminateLease(leaseId)
    await load()
  }

  const handleApprove = async (leaseId: string) => {
    setError(null)
    setActioningId(leaseId)
    try {
      await approveLease(leaseId)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActioningId(null)
    }
  }

  const handleReject = async (leaseId: string) => {
    setError(null)
    setActioningId(leaseId)
    try {
      await rejectLease(leaseId)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActioningId(null)
    }
  }

  const pendingLeases = leases.filter((lease) => lease.status === 'PENDING')

  return (
    <div>
      <PageHeader title="Leases" description="Review active leases, members, and lease status for your hostels." />

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>
      )}

      {!loading && pendingLeases.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Pending Requests</h2>
          <div className="space-y-3">
            {pendingLeases.map((lease) => (
              <div key={lease.id} className="card-surface flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-semibold text-slate-900">Room {String(lease.room_id).slice(0, 8)}</div>
                  <div className="text-sm text-slate-500">{lease.start_date} to {lease.end_date || 'Open ended'} • ₹{Number(lease.monthly_rent).toLocaleString()}/mo</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actioningId === lease.id}
                    onClick={() => handleApprove(lease.id)}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={actioningId === lease.id}
                    onClick={() => handleReject(lease.id)}
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="card-surface p-10 text-center text-slate-600">Loading leases...</div>
      ) : (
        <div className="space-y-4">
          {leases.length === 0 ? (
            <div className="card-surface p-10 text-center text-slate-600">No leases found for your hostels.</div>
          ) : leases.map((lease) => (
            <div key={lease.id} className="card-surface p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-lg font-semibold text-slate-900">Lease {String(lease.id).slice(0, 8)}</div>
                  <div className="mt-1 text-sm text-slate-500">Room {String(lease.room_id).slice(0, 8)} • {lease.start_date} to {lease.end_date || 'Open ended'}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[lease.status || 'ACTIVE']}`}>
                    {STATUS_LABELS[lease.status || 'ACTIVE']}
                  </span>
                  {lease.status === 'PENDING' && (
                    <>
                      <button type="button" disabled={actioningId === lease.id} onClick={() => handleApprove(lease.id)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 disabled:opacity-50">Approve</button>
                      <button type="button" disabled={actioningId === lease.id} onClick={() => handleReject(lease.id)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button>
                    </>
                  )}
                  {lease.status === 'ACTIVE' && (
                    <button type="button" onClick={() => handleTerminate(lease.id)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">Terminate</button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                  <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Monthly rent</div>
                  <div className="mt-2 text-lg font-bold text-slate-900">₹{Number(lease.monthly_rent).toLocaleString()}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                  <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Deposit</div>
                  <div className="mt-2 text-lg font-bold text-slate-900">₹{Number(lease.security_deposit ?? 0).toLocaleString()}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                  <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Members</div>
                  <div className="mt-2 text-lg font-bold text-slate-900">{(memberMap[lease.id] ?? []).length}</div>
                </div>
              </div>

              {(memberMap[lease.id] ?? []).length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 text-sm font-semibold text-slate-700">Lease members</div>
                  <div className="space-y-2">
                    {(memberMap[lease.id] ?? []).map((member) => (
                      <div key={member.id} className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                        Renter ID: {String(member.renter_id).slice(0, 8)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}