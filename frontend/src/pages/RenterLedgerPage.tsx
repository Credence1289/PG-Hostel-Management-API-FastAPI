import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { http, getErrorMessage } from '../services/api'
import { createLedgerEntry, deleteLedgerEntry, fetchLeaseLedger, fetchMyLeases, updateLedgerEntry } from '../services/tenantService'
import type { LedgerEntry, Lease, RenterProfile } from '../types'

export function RenterLedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([])
  const [lease, setLease] = useState<Lease | null>(null)
  const [myRenterId, setMyRenterId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ transaction_type: 'PAYMENT', description: '', amount: '', transaction_date: new Date().toISOString().slice(0, 10), status: 'PENDING' })
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = async () => {
    try {
      const [profileRes, myLeases] = await Promise.all([http.get<RenterProfile>('/renters/me'), fetchMyLeases()])
      setMyRenterId(profileRes.data.id)

      const activeLease = myLeases.find((entry) => entry.status === 'ACTIVE') || null
      setLease(activeLease)

      if (activeLease) {
        setEntries(await fetchLeaseLedger(activeLease.id))
      } else {
        setEntries([])
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const startEdit = (entry: LedgerEntry) => {
    setEditingId(entry.id)
    setForm({
      transaction_type: entry.transaction_type,
      description: entry.description || '',
      amount: String(entry.amount),
      transaction_date: entry.transaction_date,
      status: entry.status,
    })
    setError('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm({ transaction_type: 'PAYMENT', description: '', amount: '', transaction_date: new Date().toISOString().slice(0, 10), status: 'PENDING' })
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (editingId) {
      setSubmitting(true)
      try {
        await updateLedgerEntry(editingId, { ...form, amount: form.amount })
        cancelEdit()
        await load()
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (!lease) {
      setError('You need an active lease before you can add a ledger entry.')
      return
    }
    setSubmitting(true)
    try {
      await createLedgerEntry({ ...form, lease_id: lease.id, amount: form.amount })
      setForm({ ...form, description: '', amount: '' })
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const remove = async (entryId: string) => {
    if (!window.confirm('Delete this ledger entry? This cannot be undone.')) return
    setError('')
    try {
      await deleteLedgerEntry(entryId)
      setEntries((items) => items.filter((item) => item.id !== entryId))
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div>
      <PageHeader title="Ledger" description="A shared diary for your room — rent, bills, and everyday expenses. Visible to everyone on your lease." />
      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      <form onSubmit={submit} className="card-surface mb-6 p-5">
        <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Edit entry' : 'Add an entry'}</h2>
        <p className="mt-1 text-sm text-slate-600">{editingId ? 'You can only edit entries you added yourself.' : 'Your active lease is selected automatically when you save the entry.'}</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input required placeholder="Transaction type (e.g. RENT_PAYMENT, ELECTRICITY, GROCERIES)" value={form.transaction_type} onChange={(event) => setForm({ ...form, transaction_type: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" />
          <input required type="number" min="0.01" step="0.01" placeholder="Amount" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" />
          <input type="date" value={form.transaction_date} onChange={(event) => setForm({ ...form, transaction_date: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" />
          <input placeholder="Description (optional, e.g. who paid what)" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" />
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" disabled={submitting || (!editingId && !lease)} className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? 'Saving…' : editingId ? 'Save changes' : !lease ? 'No active lease' : 'Add ledger entry'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
              Cancel
            </button>
          )}
        </div>
      </form>
      {loading ? <div className="card-surface p-10 text-center text-slate-600">Loading ledger...</div> : (
        <div className="space-y-4">
          {entries.length === 0 ? <div className="card-surface p-10 text-center text-slate-600">No ledger entries found.</div> : entries.map((entry) => (
            <div key={entry.id} className="card-surface p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-lg font-semibold text-slate-900">{entry.transaction_type}</div>
                  <p className="mt-2 text-sm text-slate-600">{entry.description || 'No description provided.'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-lg font-bold text-slate-900">₹{Number(entry.amount).toLocaleString()}</div>
                    <div className="text-xs uppercase tracking-[0.12em] text-slate-500">{entry.status}</div>
                  </div>
                  {entry.renter_id === myRenterId && (
                    <div className="flex flex-col gap-1">
                      <button type="button" onClick={() => startEdit(entry)} className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">Edit</button>
                      <button type="button" onClick={() => remove(entry.id)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">Delete</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}