import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { deleteComplaint, fetchComplaints, updateComplaint } from '../services/tenantService'
import { getErrorMessage } from '../services/api'
import type { Complaint } from '../types'

export function OwnerComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchComplaints().then(setComplaints).finally(() => setLoading(false))
  }, [])

  const updateStatus = async (complaintId: string, status: Complaint['status']) => {
    setError('')
    try {
      await updateComplaint(complaintId, { status })
      setComplaints((items) => items.map((item) => item.id === complaintId ? { ...item, status } : item))
    } catch (err) {
      setError(getErrorMessage(err))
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
    <div>
      <PageHeader title="Complaints" description="Review renter complaints and update their resolution status." />
      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? <div className="card-surface p-10 text-center text-slate-600">Loading complaints...</div> : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="card-surface p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-lg font-semibold text-slate-900">{complaint.severity.toUpperCase()} issue</div>
                  <p className="mt-2 text-sm text-slate-600">{complaint.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={complaint.status || 'Pending'} onChange={(e) => updateStatus(complaint.id, e.target.value as Complaint['status'])} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(complaint.id)}
                    className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}