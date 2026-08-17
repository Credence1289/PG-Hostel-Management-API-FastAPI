import { useEffect, useState } from 'react'
import { http } from '../services/api'
import type { RenterProfile } from '../types'

export function RenterProfilePage() {
  const [profile, setProfile] = useState<RenterProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    http.get<RenterProfile>('/renters/me').then(({ data }) => setProfile(data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="card-surface p-10 text-center text-slate-600">Loading profile...</div>
  if (!profile) return null

  return (
    <div className="card-surface p-6">
      <h1 className="text-3xl font-bold text-slate-900">Renter profile</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Info label="Full name" value={profile.full_name} />
        <Info label="Phone" value={profile.phone || 'N/A'} />
        <Info label="Verification" value={profile.verification_status || 'Pending'} />
        <Info label="Joined" value={new Date(profile.created_at).toLocaleDateString()} />
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><div className="text-xs uppercase tracking-[0.12em] text-slate-500">{label}</div><div className="mt-2 text-base font-semibold text-slate-900">{value}</div></div>
}
