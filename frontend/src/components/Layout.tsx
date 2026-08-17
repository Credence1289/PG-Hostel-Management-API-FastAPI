import { Bell, Menu, UserCircle2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logo from '../assets/pg-logo.png';

const navItems = [
  { label: 'Explore', to: '/explore' },
  { label: 'Hostels', to: '/explore' },
  { label: 'About', to: '/about' },
]

const ownerNavItems = [
  { label: 'Dashboard', to: '/owner/dashboard' },
  { label: 'Hostels', to: '/owner/hostels' },
  { label: 'Rooms', to: '/owner/rooms' },
  { label: 'Leases', to: '/owner/leases' },
  { label: 'Mess', to: '/owner/mess' },
  { label: 'Complaints', to: '/owner/complaints' },
  { label: 'Profile', to: '/owner/profile' },
]

const renterNavItems = [
  { label: 'Dashboard', to: '/renter/dashboard' },
  { label: 'My Stay', to: '/renter/my-stay' },
  { label: 'Complaints', to: '/renter/complaints' },
  { label: 'Ledger', to: '/renter/ledger' },
  { label: 'Profile', to: '/renter/profile' },
]

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, role, logout } = useAuth()
  const navigate = useNavigate()
  const roleNavItems = role === 'owner' ? ownerNavItems : role === 'renter' ? renterNavItems : []

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="StayNest home">
            <img
              src={logo}
              alt="StayNest logo"
              className="h-10 w-10 rounded-xl object-contain"
            />
            <div>
              <div className="text-xl font-bold tracking-tight text-slate-900">StayNest</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${isActive ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <button type="button" aria-label="Notifications" className="rounded-full border border-slate-200 p-2 text-slate-600">
                  <Bell size={16} />
                </button>
                <Link to={role === 'owner' ? '/owner/dashboard' : '/renter/dashboard'} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
                  <UserCircle2 size={16} />
                  {role === 'owner' ? 'Owner Hub' : 'My Stay'}
                </Link>
                <button type="button" onClick={handleLogout} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400">
                  Login
                </Link>
                <Link to="/register" className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-cyan-700">
                  Register
                </Link>
              </>
            )}
          </div>

          <button type="button" className="inline-flex rounded-xl border border-slate-200 p-2 md:hidden" onClick={() => setMobileOpen((p) => !p)} aria-label="Toggle menu">
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white md:hidden">
            <div className="mx-auto max-w-7xl space-y-2 px-4 py-4">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {item.label}
                </NavLink>
              ))}
              {roleNavItems.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {item.label}
                </NavLink>
              ))}
              {!isAuthenticated && (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-700">Register</Link>
                </>
              )}
              {isAuthenticated && (
                <button type="button" onClick={handleLogout} className="block w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-medium text-slate-700">
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {isAuthenticated && roleNavItems.length > 0 && (
        <div className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            {roleNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-cyan-50 text-cyan-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-slate-900 text-slate-200">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500 font-bold text-white">S</div>
              <div>
                <div className="text-xl font-bold text-white">StayNest</div>
              </div>
            </div>
            <p className="max-w-xs text-sm text-slate-300">Find a PG that feels like home.</p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">Explore</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link to="/explore">Hostels</Link></li>
              <li><Link to="/owner/dashboard">Owner portal</Link></li>
              <li><Link to="/renter/dashboard">Renter portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">Developed by</h3>
            <p className="text-sm text-slate-300">Vinayak Dewoolkar</p>
            <p className="mt-2 text-sm text-slate-300">Built during internship at Talking Crooks IT Pvt. Ltd.</p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-sm text-slate-400">© 2026 StayNest</div>
      </footer>
    </div>
  )
}