import { Trash2, Plus, Edit3, AlertCircle, CheckCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { createRoom, deleteRoom, fetchMyHostels, fetchRoomsForHostel, updateRoom } from '../services/hostelService'
import type { Hostel, Room } from '../types'

export function OwnerRoomsPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [selectedHostelId, setSelectedHostelId] = useState('')
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [form, setForm] = useState({ room_number: '', capacity: '1', monthly_rent: '', security_deposit: '', ac_available: 'true', status: 'AVAILABLE' as 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' })
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchMyHostels()
      .then((data) => {
        setHostels(data)
        if (data[0]) setSelectedHostelId(data[0].id)
      })
      .catch(() => setError('Failed to load hostels'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedHostelId) return
    fetchRoomsForHostel(selectedHostelId).catch(() => setError('Failed to load rooms'))
  }, [selectedHostelId])

  useEffect(() => {
    if (!selectedHostelId) return
    fetchRoomsForHostel(selectedHostelId)
      .then(setRooms)
      .catch(() => setError('Failed to load rooms'))
  }, [selectedHostelId])

  const resetForm = () => {
    setForm({ room_number: '', capacity: '1', monthly_rent: '', security_deposit: '', ac_available: 'true', status: 'AVAILABLE' })
    setEditingId(null)
    setError(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (room: Room) => {
    setEditingId(room.id)
    setForm({
      room_number: room.room_number,
      capacity: String(room.capacity),
      monthly_rent: String(room.monthly_rent),
      security_deposit: String(room.security_deposit ?? 0),
      ac_available: String(room.ac_available ?? true),
      status: room.status || 'AVAILABLE',
    })
    setError(null)
    setShowModal(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedHostelId) return
    setError(null)
    setIsSubmitting(true)

    try {
      const payload = {
        room_number: form.room_number,
        capacity: Number(form.capacity),
        monthly_rent: Number(form.monthly_rent),
        security_deposit: Number(form.security_deposit || 0),
        ac_available: form.ac_available === 'true',
        status: form.status,
      }

      if (editingId) {
        await updateRoom(editingId, payload)
        setSuccess('Room updated successfully!')
      } else {
        await createRoom(selectedHostelId, payload)
        setSuccess('Room created successfully!')
      }

      setShowModal(false)
      resetForm()
      fetchRoomsForHostel(selectedHostelId).then(setRooms)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const remove = async (roomId: string) => {
    if (!window.confirm('Are you sure you want to delete this room? This action cannot be undone.')) return
    try {
      await deleteRoom(roomId)
      setSuccess('Room deleted successfully!')
      fetchRoomsForHostel(selectedHostelId).then(setRooms)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err.response?.data?.detail || err.message) || 'Failed to delete room')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Rooms" 
        description="Manage room inventory and status across your hostels."
        action={
          hostels.length > 0 && (
            <button 
              type="button" 
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              <Plus size={16} />
              Add Room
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
          No hostels found. Create a hostel first to add rooms.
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
              {hostels.map((hostel) => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="card-surface p-10 text-center text-slate-600">Loading rooms...</div>
          ) : rooms.length === 0 ? (
            <div className="card-surface p-10 text-center text-slate-600">
              No rooms yet. Add your first room using the button above!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rooms.map((room) => (
                <div key={room.id} className="card-surface p-5 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm text-slate-500">Room Number</div>
                      <div className="text-2xl font-bold text-slate-900">{room.room_number}</div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      room.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-700' :
                      room.status === 'OCCUPIED' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {room.status}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-slate-600">
                    <div className="flex justify-between"><span>Capacity</span><span className="font-semibold text-slate-900">{room.capacity} beds</span></div>
                    <div className="flex justify-between"><span>Monthly Rent</span><span className="font-semibold text-slate-900">₹{Number(room.monthly_rent).toLocaleString()}</span></div>
                    {room.security_deposit && <div className="flex justify-between"><span>Deposit</span><span className="font-semibold text-slate-900">₹{Number(room.security_deposit).toLocaleString()}</span></div>}
                    <div className="flex justify-between"><span>AC Available</span><span className="font-semibold text-slate-900">{room.ac_available ? 'Yes' : 'No'}</span></div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => openEditModal(room)} 
                      className="flex items-center gap-2 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>
                    <button 
                      type="button" 
                      onClick={() => remove(room.id)} 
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
              <h2 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Room' : 'Add New Room'}</h2>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Room Number *</label>
                <input 
                  required 
                  placeholder="e.g., 101, A1, Room 5" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                  value={form.room_number} 
                  onChange={(e) => setForm({ ...form, room_number: e.target.value })} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Capacity (beds) *</label>
                  <input 
                    required 
                    type="number" 
                    min={1} 
                    placeholder="Number of beds" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                    value={form.capacity} 
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">AC Available *</label>
                  <select 
                    value={form.ac_available} 
                    onChange={(e) => setForm({ ...form, ac_available: e.target.value })} 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <option value="true">Yes, AC available</option>
                    <option value="false">No AC</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Rent *</label>
                  <input 
                    required 
                    type="number" 
                    min={0} 
                    placeholder="Amount in ₹" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                    value={form.monthly_rent} 
                    onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Security Deposit</label>
                  <input 
                    type="number" 
                    min={0} 
                    placeholder="Amount in ₹" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" 
                    value={form.security_deposit} 
                    onChange={(e) => setForm({ ...form, security_deposit: e.target.value })} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Room Status *</label>
                <select 
                  value={form.status} 
                  onChange={(e) => setForm({ ...form, status: e.target.value as 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' })} 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <option value="AVAILABLE">Available for Rent</option>
                  <option value="OCCUPIED">Currently Occupied</option>
                  <option value="MAINTENANCE">Under Maintenance</option>
                </select>
              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Room'}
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
