import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, XCircle } from 'lucide-react'
import { api, formatINR } from '../services/api'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import { EmptyState, ErrorState, Loader } from '../components/States'

const formatBookingDate = (value) => {
  if (!value) return 'Date unavailable'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(value))
}

export default function BookingsPage() {
  const { toast } = useToast()
  const [bookings, setBookings] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const load = async () => {
    setLoading(true); setError('')
    try { const [bookingData, eventData] = await Promise.all([api.myBookings(), api.events()]); setBookings(bookingData); setEvents(eventData) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const cancel = async () => {
    setCancelling(true)
    try { await api.cancelBooking(selected.id); toast('Booking cancelled'); setSelected(null); await load() } catch (err) { toast(err.message, 'error') } finally { setCancelling(false) }
  }

  if (loading) return <Loader label="Loading bookings" />
  if (error) return <div className="mx-auto max-w-5xl px-4"><ErrorState message={error} retry={load} /></div>

  return <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12"><div className="mb-7"><p className="text-xs font-bold uppercase text-amber-dark">Your reservations</p><h1 className="mt-1 font-display text-4xl font-bold">My bookings</h1></div>{bookings.length === 0 ? <EmptyState title="No bookings yet" text="When you reserve a ticket, it will appear here." action={<Link to="/" className="button-primary">Explore events</Link>} /> : <div className="space-y-3">{bookings.map((booking) => { const event = events.find((item) => item.id === booking.event_id); const eventStarted = event ? new Date(event.date).getTime() <= new Date().getTime() : false; const canCancel = booking.status !== 'CANCELLED' && Boolean(event) && !eventStarted; return <article key={booking.id} className="rounded-lg border border-ink/10 bg-white p-4 sm:flex sm:items-center sm:justify-between sm:p-5"><div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-warm text-emerald"><CalendarDays className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase text-ink/40">Booking #{booking.id}</p><h2 className="mt-1 font-display text-xl font-bold">{event?.name || `Event ${booking.event_id}`}</h2><p className="mt-1 text-sm text-ink/60">{booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} · {formatINR(booking.total_price)}</p><p className="mt-1 text-xs text-ink/40">Booked {formatBookingDate(booking.created_at)}</p></div></div><div className="mt-4 flex items-center justify-between sm:mt-0 sm:gap-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${booking.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-emerald/10 text-emerald'}`}>{booking.status}</span>{canCancel && <button onClick={() => setSelected(booking)} className="button-secondary"><XCircle className="h-4 w-4" />Cancel</button>}</div></article> })}</div>}<Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Cancel booking"><p className="text-sm text-ink/70">This will cancel the reservation and return the tickets to inventory.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setSelected(null)} className="button-secondary">Keep booking</button><button onClick={cancel} disabled={cancelling} className="button-danger">{cancelling ? 'Cancelling...' : 'Cancel booking'}</button></div></Modal></div>
}
