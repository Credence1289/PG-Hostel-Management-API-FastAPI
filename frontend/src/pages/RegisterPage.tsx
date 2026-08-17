import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../services/api'
import { registerUser } from '../services/authService'

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', phone: '', role: 'renter' as 'owner' | 'renter', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await registerUser(form)
      setSuccess('Account created successfully. You can sign in now.')
      setTimeout(() => navigate('/login'), 900)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600 text-xl font-bold text-white">S</div>
        <h1 className="text-3xl font-bold text-slate-900">Create account</h1>
        <p className="mt-2 text-sm text-slate-600">Register as an owner or renter</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
            <input className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
            <input className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
          <select className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'owner' | 'renter' })}>
            <option value="renter">Renter</option>
            <option value="owner">Owner</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input type="email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input type="password" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
        {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-600">{success}</div>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-cyan-600 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-cyan-300">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account? <Link to="/login" className="font-semibold text-cyan-700">Login</Link>
      </p>
    </div>
  )
}
