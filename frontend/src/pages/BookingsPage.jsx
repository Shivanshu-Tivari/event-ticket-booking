import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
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
  if (error) return <div className="container section"><ErrorState message={error} retry={load} /></div>

  const statusConfig = {
    CONFIRMED: { label: 'Confirmed', bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
    CANCELLED: { label: 'Cancelled', bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/20' },
  }

  return (
    <div className="section">
      <div className="container">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Your reservations</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-text">My bookings</h1>
          <p className="mt-3 text-text-muted">All your upcoming and past reservations in one place.</p>
        </div>

        {bookings.length === 0 ? (
          <div className="flex justify-center"><EmptyState title="No bookings yet" text="When you reserve a ticket, it will appear here." action={<Link to="/events" className="button-primary">Explore events</Link>} /></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bookings.map((booking) => {
              const event = events.find((item) => item.id === booking.event_id)
              const eventStarted = event ? new Date(event.date).getTime() <= new Date().getTime() : false
              const canCancel = booking.status !== 'CANCELLED' && Boolean(event) && !eventStarted
              const cfg = statusConfig[booking.status] || statusConfig.CONFIRMED
              return (
                <article key={booking.id} className="card">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><CalendarDays className="h-6 w-6" /></div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-text-dim">Booking #{booking.id}</p>
                        <h2 className="mt-1 font-display text-lg font-bold text-text">{event?.name || `Event ${booking.event_id}`}</h2>
                        <p className="mt-1 text-sm text-text-muted">{booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} · {formatINR(booking.total_price)}</p>
                        <p className="mt-1 text-xs text-text-dim">Booked {formatBookingDate(booking.created_at)}</p>
                      </div>
                    </div>
                    <span className={`rounded-lg px-3 py-1 text-xs font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>{cfg.label}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                    <p className="text-xs text-text-dim">{event?.venue || 'Venue TBD'}</p>
                    {canCancel && (
                      <button onClick={() => setSelected(booking)} className="text-sm font-bold text-accent hover:text-accent-hover transition underline decoration-accent/40 hover:decoration-accent">Cancel booking</button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Cancel booking" size="max-w-md">
          <form className="space-y-4">
            <p className="text-sm text-text-muted">This will cancel the reservation and return the tickets to inventory.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="button-secondary">Keep booking</button>
              <button onClick={cancel} disabled={cancelling} className="button-danger">{cancelling ? 'Cancelling...' : 'Cancel booking'}</button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  )
}
