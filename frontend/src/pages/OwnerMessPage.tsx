import { Plus, Edit3, Trash2, AlertCircle, CheckCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { createMess, deleteMess, fetchMessForHostel, fetchMyHostels, updateMess } from '../services/hostelService'
import type { Hostel, Mess } from '../types'

export function OwnerMessPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [selectedHostelId, setSelectedHostelId] = useState('')
  const [mess, setMess] = useState<Mess[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    cuisine: '',
    monthly_price: '',
    description: '',
  })

  const load = async () => {
    try {
      const ownerHostels = await fetchMyHostels()
      setHostels(ownerHostels)
      if (!selectedHostelId && ownerHostels[0]) setSelectedHostelId(ownerHostels[0].id)
      if (selectedHostelId || ownerHostels[0]) {
        const activeHostelId = selectedHostelId || ownerHostels[0].id
        const hostelMess = await fetchMessForHostel(activeHostelId)
        setMess(hostelMess)
      }
    } catch (err: any) {
      setError('Failed to load mess data')
    }
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  useEffect(() => {
    if (!selectedHostelId) return
    void (async () => {
      try {
        const hostelMess = await fetchMessForHostel(selectedHostelId)
        setMess(hostelMess)
      } catch (err: any) {
        setError('Failed to load mess for this hostel')
      }
    })()
  }, [selectedHostelId])

  const resetForm = () => {
    setForm({ name: '', phone: '', address: '', cuisine: '', monthly_price: '', description: '' })
    setEditingId(null)
    setError(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (entry: Mess) => {
    setEditingId(entry.id)
    setForm({
      name: entry.name,
      phone: entry.contact_phone,
      address: entry.address,
      cuisine: entry.cuisine || '',
      monthly_price: String(entry.monthly_price),
      description: entry.description || '',
    })
    setError(null)
    setShowModal(true)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedHostelId) return
    setError(null)
    setIsSubmitting(true)

    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: form.address,
        cuisine: form.cuisine,
        monthly_price: Number(form.monthly_price),
        description: form.description,
      }

      if (editingId) {
        await updateMess(editingId, payload)
        setSuccess('Mess updated successfully!')
      } else {
        await createMess(selectedHostelId, payload)
        setSuccess('Mess added successfully!')
      }

      setShowModal(false)
      resetForm()
      const nextMess = await fetchMessForHostel(selectedHostelId)
      setMess(nextMess)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const remove = async (messId: string) => {
    if (!window.confirm('Are you sure you want to delete this mess? This action cannot be undone.')) return
    try {
      await deleteMess(messId)
      setSuccess('Mess deleted successfully!')
      const nextMess = await fetchMessForHostel(selectedHostelId)
      setMess(nextMess)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'Failed to delete mess')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Mess Management" 
        description="Configure and update mess services for your hostels."
        action={
          hostels.length > 0 && (
            <button 
              type="button" 
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              <Plus size={16} />
              Add Mess
            </button>
          )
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

      {hostels.length === 0 ? (
        <div className="card-surface p-10 text-center text-slate-600">
          No hostels found. Create a hostel first to add mess services.
        </div>
      ) : (
        <>
          <div className="card-surface p-5">
            <label className="block text-sm font-medium text-slate-700 mb-3">Select Hostel</label>
            <select 
              value={selectedHostelId} 
              onChange={(e) => setSelectedHostelId(e.target.value)} 
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {hostels.map((hostel) => (
                <option key={hostel.id} value={hostel.id}>{hostel.name}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="card-surface p-10 text-center text-slate-600">Loading mess options...</div>
          ) : mess.length === 0 ? (
            <div className="card-surface p-10 text-center text-slate-600">
              No mess services configured yet. Add one using the button above!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {mess.map((entry) => (
                <div key={entry.id} className="card-surface p-5 flex flex-col">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{entry.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">{entry.cuisine || 'Mixed cuisine'}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-slate-600 mt-3 flex-1">
                    <div className="flex justify-between">
                      <span>Monthly Price</span>
                      <span className="font-semibold text-slate-900">₹{Number(entry.monthly_price).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Phone</span>
                      <span className="font-semibold text-slate-900">{entry.contact_phone}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{entry.address}</p>
                  {entry.description && <p className="mt-2 text-sm text-slate-600 italic">{entry.description}</p>}
                  <div className="mt-4 flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => openEditModal(entry)} 
                      className="flex items-center gap-2 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>
                    <button 
                      type="button" 
                      onClick={() => remove(entry.id)} 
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
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-4 z-50">
          <div className="card-surface w-full max-w-2xl p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Mess' : 'Add New Mess'}</h2>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mess Name *</label>
                <input 
                  required 
                  placeholder="Enter mess name" 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone *</label>
                  <input 
                    required 
                    placeholder="Enter phone number" 
                    value={form.phone} 
                    onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Price *</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    placeholder="Amount in ₹" 
                    value={form.monthly_price} 
                    onChange={(e) => setForm({ ...form, monthly_price: e.target.value })} 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cuisine Type</label>
                <input 
                  placeholder="e.g., North Indian, South Indian, Mixed" 
                  value={form.cuisine} 
                  onChange={(e) => setForm({ ...form, cuisine: e.target.value })} 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address *</label>
                <textarea 
                  required 
                  placeholder="Enter mess address" 
                  value={form.address} 
                  onChange={(e) => setForm({ ...form, address: e.target.value })} 
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea 
                  placeholder="Add any additional details about the mess" 
                  value={form.description} 
                  onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Mess'}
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
  );
}
