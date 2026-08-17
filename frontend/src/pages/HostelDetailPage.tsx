import { AlertCircle, BedDouble, CheckCircle, CheckCircle2, MapPin, Phone, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchHostelById, fetchMessForHostel, fetchRoomsForHostel } from '../services/hostelService'
import { createLease, type LeaseCreatePayload } from '../services/tenantService'
import { getErrorMessage } from '../services/api'
import type { Hostel, Mess, Room } from '../types'

export function HostelDetailPage() {
  const { hostelId } = useParams()
  const [hostel, setHostel] = useState<Hostel | null>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [mess, setMess] = useState<Mess[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [bookingRoom, setBookingRoom] = useState<Room | null>(null)
  const [bookingForm, setBookingForm] = useState({ start_date: '', end_date: '', mess_id: '' })
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null)
  const [isBooking, setIsBooking] = useState(false)

  useEffect(() => {
    if (!hostelId) return

    Promise.all([
      fetchHostelById(hostelId),
      fetchRoomsForHostel(hostelId),
      fetchMessForHostel(hostelId),
    ])
      .then(([hostelData, roomData, messData]) => {
        setHostel(hostelData)
        setRooms(roomData)
        setMess(messData)
      })
      .catch(() => setError('Unable to load this hostel’s details.'))
      .finally(() => setLoading(false))
  }, [hostelId])

  const openBookingModal = (room: Room) => {
    setBookingRoom(room)
    setBookingForm({ start_date: '', end_date: '', mess_id: '' })
    setBookingError(null)
    setBookingSuccess(null)
  }

  const closeBookingModal = () => {
    setBookingRoom(null)
    setBookingError(null)
  }

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingRoom) return
    setBookingError(null)
    setIsBooking(true)

    try {
      const payload: LeaseCreatePayload = {
        start_date: bookingForm.start_date,
        end_date: bookingForm.end_date || null,
        monthly_rent: bookingRoom.monthly_rent,
        security_deposit: bookingRoom.security_deposit ?? 0,
        mess_id: bookingForm.mess_id || null,
      }
      await createLease(bookingRoom.id, payload)
      setBookingSuccess('Booking request sent — awaiting owner approval.')
      setBookingRoom(null)
    } catch (err) {
      // The backend returns 409 with "This room already has an active lease
      // or a pending request" when the room is unavailable — surface that
      // (and any other error) as-is since the interceptor already extracts detail.
      setBookingError(getErrorMessage(err))
    } finally {
      setIsBooking(false)
    }
  }

  if (loading) return <div className="card-surface p-10 text-center text-slate-600">Loading hostel details...</div>
  if (error) return <div className="card-surface p-10 text-center text-red-600">{error}</div>
  if (!hostel) return null

  const availableRoomCount = rooms.filter((room) => room.status === 'AVAILABLE').length

  return (
    <div className="space-y-8">
      {bookingSuccess && (
        <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle size={20} className="mt-0.5 flex-shrink-0 text-emerald-600" />
          <div>
            <div className="font-medium text-emerald-900">Request sent</div>
            <div className="text-sm text-emerald-800">{bookingSuccess}</div>
          </div>
        </div>
      )}

      <section className="rounded-[30px] bg-gradient-to-r from-cyan-600 to-sky-700 p-8 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]">StayNest</div>
            <h1 className="text-4xl font-bold">{hostel.name}</h1>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="text-xs uppercase tracking-[0.12em] text-cyan-100">Available rooms</div>
            <div className="mt-2 text-3xl font-bold">{availableRoomCount}</div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="card-surface p-6">
          <div className="mb-4 flex items-center gap-2 text-cyan-700">
            <MapPin size={18} />
            <span className="font-medium">{hostel.city || 'City'}, {hostel.state || 'State'}</span>
          </div>
          <p className="text-slate-600">{hostel.address}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <InfoTile label="Pincode" value={hostel.pincode || 'N/A'} />
            <InfoTile label="Owner contact" value={hostel.phone || 'N/A'} />
            <InfoTile label="Rooms" value={`${rooms.length} listed`} />
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-xl font-bold text-slate-900">Quick facts</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span>Monthly rent</span>
              <span className="font-semibold text-slate-900">From ₹18k</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span>AC rooms</span>
              <span className="font-semibold text-slate-900">{rooms.filter((room) => room.ac_available).length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>House status</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Live</span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Available rooms</h2>
          <span className="text-sm text-slate-500">{rooms.length} total</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <div key={room.id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Room</p>
                  <h3 className="text-2xl font-bold text-slate-900">{room.room_number}</h3>
                </div>
                <span className={`badge ${room.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-700' : room.status === 'MAINTENANCE' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'}`}>
                  {room.status || 'UNKNOWN'}
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2"><Users size={16} /> Capacity</span><span className="font-semibold text-slate-900">{room.capacity}</span></div>
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} /> Rent</span><span className="font-semibold text-slate-900">₹{Number(room.monthly_rent).toLocaleString()}</span></div>
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2"><BedDouble size={16} /> Deposit</span><span className="font-semibold text-slate-900">₹{Number(room.security_deposit ?? 0).toLocaleString()}</span></div>
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2"><Phone size={16} /> AC</span><span className="font-semibold text-slate-900">{room.ac_available ? 'Available' : 'Not available'}</span></div>
              </div>

              <button
                type="button"
                disabled={room.status !== 'AVAILABLE'}
                onClick={() => openBookingModal(room)}
                className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {room.status === 'AVAILABLE' ? 'Request to Book' : 'Currently Unavailable'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Mess options</h2>
        </div>
        {mess.length === 0 ? (
          <div className="card-surface p-6 text-slate-500">No mess details available for this hostel.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {mess.map((entry) => (
              <div key={entry.id} className="card-surface p-5">
                <h3 className="text-xl font-bold text-slate-900">{entry.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{entry.address}</p>
                <div className="mt-4 grid gap-2 text-sm text-slate-600">
                  <div className="flex justify-between"><span>Cuisine</span><span className="font-semibold text-slate-900">{entry.cuisine || 'N/A'}</span></div>
                  <div className="flex justify-between"><span>Price</span><span className="font-semibold text-slate-900">₹{Number(entry.monthly_price).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>Phone</span><span className="font-semibold text-slate-900">{entry.contact_phone}</span></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {bookingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="card-surface w-full max-w-lg p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Book Room {bookingRoom.room_number}</h2>
              <p className="mt-1 text-sm text-slate-500">
                Your request will be sent to the owner for approval. The lease stays in
                <span className="font-semibold"> Pending Approval</span> until they respond.
              </p>
            </div>

            {bookingError && (
              <div className="mb-4 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <AlertCircle size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
                <div>
                  <div className="font-medium text-red-900">Unable to book</div>
                  <div className="text-sm text-red-800">{bookingError}</div>
                </div>
              </div>
            )}

            <form onSubmit={submitBooking} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Start date *</label>
                  <input
                    required
                    type="date"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                    value={bookingForm.start_date}
                    onChange={(e) => setBookingForm({ ...bookingForm, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">End date</label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                    value={bookingForm.end_date}
                    onChange={(e) => setBookingForm({ ...bookingForm, end_date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Mess (optional)</label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                  value={bookingForm.mess_id}
                  onChange={(e) => setBookingForm({ ...bookingForm, mess_id: e.target.value })}
                >
                  <option value="">No mess</option>
                  {mess.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name} — ₹{Number(entry.monthly_price).toLocaleString()}/mo
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                <div className="flex justify-between"><span>Monthly rent</span><span className="font-semibold text-slate-900">₹{Number(bookingRoom.monthly_rent).toLocaleString()}</span></div>
                <div className="flex justify-between"><span>Security deposit</span><span className="font-semibold text-slate-900">₹{Number(bookingRoom.security_deposit ?? 0).toLocaleString()}</span></div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="submit"
                  disabled={isBooking}
                  className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isBooking ? 'Sending request...' : 'Send Booking Request'}
                </button>
                <button
                  type="button"
                  onClick={closeBookingModal}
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

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-xs uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-2 text-base font-semibold text-slate-900">{value}</div>
    </div>
  )
}