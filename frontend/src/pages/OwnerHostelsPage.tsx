import { Plus, Trash2, Edit3, AlertCircle, CheckCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { createHostel, deleteHostel, fetchMyHostels, updateHostel } from '../services/hostelService'
import type { Hostel } from '../types'

export function OwnerHostelsPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', address: '', city: '', state: '', pincode: '', phone: '' })
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    fetchMyHostels()
      .then(setHostels)
      .catch((err) => {
        setError('Failed to load hostels: ' + (err.message || 'Unknown error'))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const resetForm = () => {
    setForm({ name: '', address: '', city: '', state: '', pincode: '', phone: '' })
    setEditingId(null)
    setError(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (hostel: Hostel) => {
    setEditingId(hostel.id)
    setForm({
      name: hostel.name,
      address: hostel.address,
      city: hostel.city || '',
      state: hostel.state || '',
      pincode: hostel.pincode || '',
      phone: hostel.phone || '',
    })
    setError(null)
    setShowModal(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const payload = { ...form }
      if (editingId) {
        await updateHostel(editingId, payload)
        setSuccess('Hostel updated successfully!')
      } else {
        await createHostel(payload)
        setSuccess('Hostel created successfully!')
      }
      setShowModal(false)
      resetForm()
      load()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const remove = async (hostelId: string) => {
    if (!window.confirm('Are you sure you want to delete this hostel? This action cannot be undone.')) return
    try {
      await deleteHostel(hostelId)
      setSuccess('Hostel deleted successfully!')
      load()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'Failed to delete hostel')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Hostels" 
        description="Create and manage the properties you own." 
        action={
          <button 
            type="button" 
            onClick={openCreateModal} 
            className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus size={16} />
            Create Hostel
          </button>
        } 
      />

      {error && (
        <div className="flex gap-3 rounded-xl bg-red-50 p-4 border border-red-200">
          <AlertCircle size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
          <div>
            <div className="font-medium text-red-900">Error</div>
            <div className="text-sm text-red-800">{error}</div>
          </div>
        </div>
      )}

      {success && (
        <div className="flex gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-200">
          <CheckCircle size={20} className="mt-0.5 flex-shrink-0 text-emerald-600" />
          <div>
            <div className="font-medium text-emerald-900">Success</div>
            <div className="text-sm text-emerald-800">{success}</div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card-surface p-10 text-center text-slate-600">Loading hostels...</div>
      ) : hostels.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <div className="text-slate-600">No hostels yet. Create your first hostel to get started!</div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {hostels.map((hostel) => (
            <div key={hostel.id} className="card-surface p-5 flex flex-col">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900">{hostel.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{hostel.city}, {hostel.state}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">{hostel.address}</p>
              <div className="mt-2 text-sm text-slate-500">Phone: {hostel.phone || 'Not provided'}</div>
              <div className="mt-4 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => openEditModal(hostel)} 
                  className="flex items-center gap-2 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 size={14} />
                  Edit
                </button>
                <button 
                  type="button" 
                  onClick={() => remove(hostel.id)} 
                  className="flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-4 z-50">
          <div className="card-surface w-full max-w-2xl p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Hostel' : 'Create New Hostel'}</h2>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Hostel Name *</label>
                <input 
                  required 
                  placeholder="Enter hostel name" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">City *</label>
                <input 
                  required 
                  placeholder="Enter city" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  value={form.city} 
                  onChange={(e) => setForm({ ...form, city: e.target.value })} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">State *</label>
                <input 
                  required 
                  placeholder="Enter state" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  value={form.state} 
                  onChange={(e) => setForm({ ...form, state: e.target.value })} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address *</label>
                <textarea 
                  required 
                  placeholder="Enter full address" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  rows={3}
                  value={form.address} 
                  onChange={(e) => setForm({ ...form, address: e.target.value })} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pincode</label>
                  <input 
                    placeholder="Enter pincode" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                    value={form.pincode} 
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                  <input 
                    placeholder="Enter phone number" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                    value={form.phone} 
                    onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Hostel'}
                </button>
                <button 
                  type="button" 
                  onClick={() => { setShowModal(false); resetForm(); }} 
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
