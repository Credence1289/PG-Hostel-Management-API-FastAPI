import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { createComplaint, deleteComplaint, fetchMyLeases, fetchMyComplaints, fetchRoom, updateComplaint } from '../services/tenantService'
import { getErrorMessage } from '../services/api'
import type { Complaint, Lease, Room } from '../types'

export function RenterComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [lease, setLease] = useState<Lease | null>(null)
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [form, setForm] = useState({ description: '', severity: 'low' as 'low' | 'medium' | 'high' })
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = async (showRefreshState = false) => {
    if (showRefreshState) setRefreshing(true)
    const [complaintsResult, leasesResult] = await Promise.allSettled([fetchMyComplaints(), fetchMyLeases()])
    if (complaintsResult.status === 'fulfilled') setComplaints(complaintsResult.value)
    if (leasesResult.status === 'fulfilled') {
      const myLeases = leasesResult.value
      const booking = myLeases.find((entry) => entry.status === 'ACTIVE') || myLeases.find((entry) => entry.status === 'PENDING') || myLeases[0]
      if (booking) {
        setLease(booking)
        try {
          setRoom(await fetchRoom(booking.room_id))
        } catch (err) {
          setError(getErrorMessage(err))
        }
      } else {
        setLease(null)
        setRoom(null)
      }
    }
    const failedResult = [complaintsResult, leasesResult].find((result) => result.status === 'rejected')
    if (failedResult?.status === 'rejected') setError(getErrorMessage(failedResult.reason))
    setLoading(false)
    if (showRefreshState) setRefreshing(false)
  }

  useEffect(() => {
    void load()
    const intervalId = window.setInterval(() => void load(), 15000)
    return () => window.clearInterval(intervalId)
  }, [])

  const startEdit = (complaint: Complaint) => {
    setEditingId(complaint.id)
    setForm({ description: complaint.description, severity: complaint.severity })
    setError('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm({ description: '', severity: 'low' })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (editingId) {
      setSubmitting(true)
      try {
        await updateComplaint(editingId, { description: form.description, severity: form.severity })
        cancelEdit()
        await load()
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (lease?.status !== 'ACTIVE' || !room) {
      setError('You need an active lease before you can file a complaint.')
      return
    }
    setSubmitting(true)
    try {
      await createComplaint({ ...form, room_id: room.id, status: 'Pending' })
      setForm({ description: '', severity: 'low' })
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const remove = async (complaintId: string) => {
    if (!window.confirm('Delete this complaint? This cannot be undone.')) return
    setError('')
    try {
      await deleteComplaint(complaintId)
      setComplaints((items) => items.filter((item) => item.id !== complaintId))
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Complaints" description="Report issues or view your own complaint timeline." action={<button type="button" onClick={() => void load(true)} disabled={refreshing} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">{refreshing ? 'Refreshing…' : 'Refresh booking status'}</button>} />

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <form onSubmit={submit} className="card-surface p-5">
        {editingId ? (
          <div className="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Editing your complaint.</div>
        ) : lease?.status === 'ACTIVE' ? (
          <div className="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Submitting a complaint for room <strong>{room?.room_number}</strong>.</div>
        ) : (
          <div className="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Your active room is selected automatically when you submit.</div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as 'low' | 'medium' | 'high' })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <textarea required rows={4} placeholder="Describe the issue" className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" disabled={submitting || (!editingId && lease?.status !== 'ACTIVE')} className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? 'Saving…' : editingId ? 'Save changes' : lease?.status !== 'ACTIVE' ? 'No active lease' : 'Submit complaint'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        {loading ? <div className="card-surface p-10 text-center text-slate-600">Loading complaints...</div> : complaints.map((complaint) => (
          <div key={complaint.id} className="card-surface p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-lg font-semibold text-slate-900">{complaint.severity} severity</div>
                <p className="mt-2 text-sm text-slate-600">{complaint.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">{complaint.status || 'Pending'}</span>
                {(complaint.status || 'Pending') === 'Pending' && (
                  <>
                    <button type="button" onClick={() => startEdit(complaint)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Edit</button>
                    <button type="button" onClick={() => remove(complaint.id)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">Delete</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}