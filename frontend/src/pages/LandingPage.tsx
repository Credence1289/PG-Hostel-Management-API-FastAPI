import { ArrowRight, Building2, MapPin, ShieldCheck, Star, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { fetchHostels } from '../services/hostelService'
import type { Hostel } from '../types'

const popularAreas = ['Bandra', 'Andheri', 'Powai', 'Khar', 'Navi Mumbai', 'Pune']

export function LandingPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    void fetchHostels()
      .then((data) => setHostels(data))
      .catch(() => setHostels([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return hostels.slice(0, 3)
    return hostels.filter((hostel) =>
      [hostel.name, hostel.city, hostel.state, hostel.address].filter(Boolean).some((value) =>
        String(value).toLowerCase().includes(term),
      ),
    ).slice(0, 3)
  }, [hostels, query])

  return (
    <div className="space-y-12 pb-10">
      <section className="rounded-[32px] border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-sky-50 p-6 shadow-sm sm:p-8 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white px-3 py-1 text-sm font-medium text-cyan-700">
              <Star size={14} className="fill-current" />
              Curated PG stays across the city
            </div>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Find a PG that feels like home.</h1>
            <p className="mt-4 max-w-xl text-lg text-slate-600">Discover verified hostels with clear availability, comfortable rooms, and a hassle-free move-in experience.</p>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Where do you want to live?</label>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by city, area, or hostel name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-cyan-500"
                  />
                </div>
                <Link to="/explore" className="inline-flex items-center justify-center rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white hover:bg-cyan-700">
                  Search stays
                  <ArrowRight className="ml-2" size={16} />
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Featured stay</p>
                <h2 className="text-2xl font-bold text-slate-900">{filtered[0]?.name || 'City Nest'}</h2>
              </div>
              <div className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Verified</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-slate-200 to-slate-100 p-6">
              <div className="mb-4 flex items-center justify-between text-sm text-slate-600">
                <span className="inline-flex items-center gap-2"><MapPin size={16} /> {filtered[0]?.city || 'Mumbai'}</span>
                <span className="font-semibold text-slate-900">₹{(filtered[0]?.name ? '18k' : '20k')}/mo</span>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Available rooms</span>
                  <span className="rounded-full bg-cyan-50 px-2 py-1 text-xs font-medium text-cyan-700">Live</span>
                </div>
                <div className="text-2xl font-bold text-slate-900">{filtered[0] ? '12+' : '8+'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Popular areas</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Explore neighborhoods that fit your lifestyle</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {popularAreas.map((area) => (
            <div key={area} className="card-surface p-4 hover:-translate-y-0.5 hover:shadow-md transition-all">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
                <MapPin size={18} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{area}</h3>
              <p className="mt-1 text-sm text-slate-500">Ready-to-move PGs</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Featured hostels</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Top choices near you</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-cyan-700 hover:text-cyan-800">View all</Link>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="card-surface h-60 animate-pulse bg-slate-100" />)}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {filtered.map((hostel) => (
              <article key={hostel.id} className="card-surface overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
                <div className="h-40 bg-gradient-to-br from-cyan-200 via-sky-200 to-slate-200 p-5">
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700">Popular</span>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3 text-slate-900 backdrop-blur-sm">
                      <div className="text-xs uppercase tracking-[0.12em] text-slate-500">From</div>
                      <div className="mt-1 text-2xl font-bold">₹18k</div>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-slate-900">{hostel.name}</h3>
                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={14} />
                    {hostel.city || 'City'} • {hostel.state || 'State'}
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{hostel.address}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-600">Available rooms</span>
                    <span className="text-sm text-slate-500">Live</span>
                  </div>
                  <Link to={`/hostels/${hostel.id}`} className="mt-4 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                    View hostel
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Building2,
            title: 'Verified stays',
            description: 'Discover well-managed hostels with transparent room details and clear availability.',
          },
          {
            icon: TrendingUp,
            title: 'Strong visibility',
            description: 'Owners can manage hostels, rooms, leases, and complaints with a streamlined workflow.',
          },
          {
            icon: ShieldCheck,
            title: 'Trusted tenancy',
            description: 'Renters can track their stay, complaints, and ledger in one secure place.',
          },
        ].map(({ icon: Icon, title, description }) => (
          <div key={title} className="card-surface p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
              <Icon size={18} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{description}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
