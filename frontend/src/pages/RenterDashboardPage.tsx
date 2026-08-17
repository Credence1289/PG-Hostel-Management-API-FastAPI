import { CreditCard, Home, ShieldCheck, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { http } from '../services/api'
import { fetchMyLeases, fetchRoom } from '../services/tenantService'
import type { Complaint, LedgerEntry, Lease, RenterProfile, Room } from '../types'

export function RenterDashboardPage() {
  const [profile, setProfile] = useState<RenterProfile | null>(null)
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [lease, setLease] = useState<Lease | null>(null)
  const [room, setRoom] = useState<Room | null>(null)

  useEffect(() => {
    const load = async () => {
      const [profileRes, complaintRes, ledgerRes] = await Promise.all([
      http.get<RenterProfile>('/renters/me'),
      http.get<Complaint[]>('/complaints/me'),
      http.get<LedgerEntry[]>('/renters/me/ledger'),
      ])
      setProfile(profileRes.data)
      setComplaints(complaintRes.data)
      setLedger(ledgerRes.data)
      const myLeases = await fetchMyLeases()
      const booking = myLeases.find((entry) => entry.status === 'ACTIVE') || myLeases.find((entry) => entry.status === 'PENDING') || myLeases[0]
      if (!booking) return
      setLease(booking)
      setRoom(await fetchRoom(booking.room_id))
    }
    void load().catch(() => undefined)
    const intervalId = window.setInterval(() => void load().catch(() => undefined), 30000)
    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Renter dashboard</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Welcome back, {profile?.full_name || 'Renter'}</h1>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Home} label="Current hostel" value={room ? 'Booked stay' : 'N/A'} tone="bg-cyan-50 text-cyan-700" />
        <Stat icon={UserRound} label="Current room" value={room?.room_number || 'N/A'} tone="bg-sky-50 text-sky-700" />
        <Stat icon={CreditCard} label="Monthly rent" value={lease ? `₹${Number(lease.monthly_rent).toLocaleString()}` : '₹0'} tone="bg-emerald-50 text-emerald-700" />
        <Stat icon={ShieldCheck} label="Lease status" value={lease?.status === 'PENDING' ? 'Pending approval' : lease?.status === 'REJECTED' ? 'Rejected' : lease?.status || 'No booking'} tone="bg-violet-50 text-violet-700" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-xl font-bold text-slate-900">Recent complaints</h2>
          <div className="mt-4 space-y-3">
            {complaints.length === 0 ? <p className="text-sm text-slate-500">No complaints recorded yet.</p> : complaints.slice(0, 3).map((entry) => (
              <div key={entry.id} className="rounded-2xl bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800">{entry.severity}</span>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">{entry.status || 'Pending'}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{entry.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="text-xl font-bold text-slate-900">Recent ledger activity</h2>
          <div className="mt-4 space-y-3">
            {ledger.length === 0 ? <p className="text-sm text-slate-500">No ledger entries yet.</p> : ledger.slice(0, 3).map((entry) => (
              <div key={entry.id} className="rounded-2xl bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800">{entry.transaction_type}</span>
                  <span className="font-semibold text-slate-900">₹{Number(entry.amount).toLocaleString()}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{entry.transaction_date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: string }) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-500">{label}</div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{value}</div>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={20} /></div>
      </div>
    </div>
  )
}
