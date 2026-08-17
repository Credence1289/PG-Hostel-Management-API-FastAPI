import { Activity, ArrowRight, Building2, CircleDollarSign, Home, ShieldAlert, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { fetchMyHostels, fetchRoomsForHostel } from '../services/hostelService'
import { getErrorMessage } from '../services/api'
import { fetchComplaints, fetchOwnerLeases } from '../services/tenantService'
import type { Complaint, Hostel, Lease, Room } from '../types'

export function OwnerDashboardPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [leases, setLeases] = useState<Lease[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void (async () => {
      const [hostelsResult, leasesResult, complaintsResult] = await Promise.allSettled([fetchMyHostels(), fetchOwnerLeases(), fetchComplaints()])
      if (hostelsResult.status === 'fulfilled') {
        setHostels(hostelsResult.value)
        const roomResults = await Promise.allSettled(hostelsResult.value.map((hostel) => fetchRoomsForHostel(hostel.id)))
        setRooms(roomResults.flatMap((result) => result.status === 'fulfilled' ? result.value : []))
      }
      if (leasesResult.status === 'fulfilled') setLeases(leasesResult.value)
      if (complaintsResult.status === 'fulfilled') setComplaints(complaintsResult.value)

      const failures = [hostelsResult, leasesResult, complaintsResult].filter((result) => result.status === 'rejected')
      if (failures.length > 0) setError(`Some dashboard data could not be loaded: ${getErrorMessage((failures[0] as PromiseRejectedResult).reason)}`)
      setLoading(false)
    })()
  }, [])

  const stats = [
    { label: 'Total hostels', value: hostels.length, icon: Building2, tone: 'bg-cyan-50 text-cyan-700' },
    { label: 'Total rooms', value: rooms.length, icon: Home, tone: 'bg-sky-50 text-sky-700' },
    { label: 'Available rooms', value: rooms.filter((r) => r.status === 'AVAILABLE').length, icon: Activity, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Occupied rooms', value: rooms.filter((r) => r.status === 'OCCUPIED').length, icon: Users, tone: 'bg-violet-50 text-violet-700' },
    { label: 'Active leases', value: leases.filter((lease) => lease.status === 'ACTIVE').length, icon: CircleDollarSign, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Pending bookings', value: leases.filter((lease) => lease.status === 'PENDING').length, icon: CircleDollarSign, tone: 'bg-orange-50 text-orange-700' },
    { label: 'Pending complaints', value: complaints.filter((entry) => entry.status === 'Pending').length, icon: ShieldAlert, tone: 'bg-rose-50 text-rose-700' },
  ]

  const managementSections = [
    {
      title: 'Hostel Management',
      description: 'Create, edit, and manage your hostels',
      link: '/owner/hostels',
      icon: Building2,
      count: hostels.length,
      countLabel: 'Active hostels',
    },
    {
      title: 'Room Management',
      description: 'Manage rooms and availability across hostels',
      link: '/owner/rooms',
      icon: Home,
      count: rooms.length,
      countLabel: 'Total rooms',
    },
    {
      title: 'Mess Management',
      description: 'Configure and update mess services',
      link: '/owner/mess',
      icon: Users,
      count: 0,
      countLabel: 'Mess entries',
    },
    {
      title: 'Lease Management',
      description: 'Approve pending bookings and manage lease agreements',
      link: '/owner/leases',
      icon: CircleDollarSign,
      count: leases.filter((l) => l.status === 'PENDING').length,
      countLabel: 'Pending requests',
    },
    {
      title: 'Complaint Management',
      description: 'Review and resolve renter complaints',
      link: '/owner/complaints',
      icon: ShieldAlert,
      count: complaints.filter((c) => c.status === 'Pending').length,
      countLabel: 'Pending complaints',
    },
  ]

  if (loading) return <div className="card-surface p-10 text-center text-slate-600">Loading dashboard...</div>

  const pendingLeases = leases.filter((lease) => lease.status === 'PENDING')

  return (
    <div className="space-y-8">
      <PageHeader title="Owner dashboard" description="Track your hostels, rooms, leases, and complaint workload in real time." />

      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}

      {pendingLeases.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-amber-950">Pending booking requests</h2>
              <p className="mt-1 text-sm text-amber-800">Review and approve or reject these requests from your lease management page.</p>
            </div>
            <Link to="/owner/leases" className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">Review requests</Link>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {pendingLeases.map((lease) => <div key={lease.id} className="rounded-xl bg-white/75 p-3 text-sm text-amber-950"><div className="font-semibold">Room {String(lease.room_id).slice(0, 8)}</div><div className="mt-1 text-amber-800">{lease.start_date} to {lease.end_date || 'Open ended'}</div></div>)}
          </div>
        </section>
      )}
      
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Quick Statistics</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-500">{label}</div>
                  <div className="mt-3 text-3xl font-bold text-slate-900">{value}</div>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={20} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Management Areas</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {managementSections.map(({ title, description, link, icon: Icon, count, countLabel }) => (
            <Link key={link} to={link}>
              <div className="card-surface h-full p-5 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-100 text-slate-600">
                        <Icon size={18} />
                      </div>
                      <h3 className="font-semibold text-slate-900">{title}</h3>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{description}</p>
                    <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2">
                      <div className="text-2xl font-bold text-slate-900">{count}</div>
                      <div className="text-xs text-slate-500">{countLabel}</div>
                    </div>
                  </div>
                  <ArrowRight size={16} className="mt-1 text-slate-400" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
