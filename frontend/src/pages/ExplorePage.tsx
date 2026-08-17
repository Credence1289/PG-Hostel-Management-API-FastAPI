import { Filter, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchHostels } from '../services/hostelService'
import type { Hostel } from '../types'

export function ExplorePage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void fetchHostels()
      .then((data) => setHostels(data))
      .catch(() => setError('Unable to load hostels right now.'))
      .finally(() => setLoading(false))
  }, [])

  const cities = useMemo(
    () => [...new Set(hostels.map((hostel) => hostel.city).filter((value): value is string => Boolean(value)))],
    [hostels],
  )
  const states = useMemo(
    () => [...new Set(hostels.map((hostel) => hostel.state).filter((value): value is string => Boolean(value)))],
    [hostels],
  )

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return hostels.filter((hostel) => {
      const matchesQuery = !keyword ||
        [hostel.name, hostel.address, hostel.city, hostel.state].filter(Boolean).some((value) =>
          String(value).toLowerCase().includes(keyword),
        )
      const matchesCity = !city || hostel.city === city
      const matchesState = !stateFilter || hostel.state === stateFilter
      return matchesQuery && matchesCity && matchesState
    })
  }, [hostels, search, city, stateFilter])

  return (
    <div className="space-y-8">
      <div className="card-surface p-5">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.7fr_0.7fr]">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by hostel, city, state"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 text-slate-400" size={18} />
            <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3">
              <option value="">All cities</option>
              {cities.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-3.5 text-slate-400" size={18} />
            <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3">
              <option value="">All states</option>
              {states.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Explore hostels</h1>
        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-sm font-medium text-cyan-700">
          <Filter size={14} />
          {filtered.length} matching stays
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4].map((i) => <div key={i} className="card-surface h-72 animate-pulse bg-slate-100" />)}
        </div>
      ) : error ? (
        <div className="card-surface p-10 text-center text-red-600">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-10 text-center text-slate-600">
          No hostels match your current filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((hostel) => (
            <article key={hostel.id} className="card-surface overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
              <div className="h-40 bg-gradient-to-br from-cyan-200 to-sky-100 p-5">
                <div className="flex h-full items-end justify-between">
                  <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700">Verified PG</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Live</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-slate-900">{hostel.name}</h2>
                  <div className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">From ₹18k</div>
                </div>
                <p className="mt-2 flex items-center gap-1 text-sm text-slate-600">
                  <MapPin size={14} />
                  {hostel.city || 'City'}{hostel.state ? `, ${hostel.state}` : ''}
                </p>
                <p className="mt-3 text-sm text-slate-600">{hostel.address}</p>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                  <span>{hostel.phone || 'Contact available'}</span>
                  <span>Rooms • {hostel.pincode || 'PIN'}</span>
                </div>
                <Link to={`/hostels/${hostel.id}`} className="mt-5 inline-flex rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700">
                  View hostel
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
