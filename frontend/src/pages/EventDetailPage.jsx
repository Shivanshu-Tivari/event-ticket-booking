import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { CalendarDays, MapPin, Ticket, ChevronLeft } from 'lucide-react'
import { api, formatINR } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import { EmptyState, ErrorState, Loader } from '../components/States'
import EventImage from '../components/EventImage'
import { formatEventDate } from '../components/EventCard'

export default function EventDetailPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingOpen, setBookingOpen] = useState(false)
  const [tickets, setTickets] = useState(1)
  const [booking, setBooking] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const events = await api.events(); setEvent(events.find((item) => item.id === Number(eventId)) || null) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [eventId])
  useEffect(() => { load() }, [load])

  const openBooking = () => {
    if (!user) { navigate('/login', { state: { from: `/events/${eventId}` } }); return }
    setBookingOpen(true)
  }

  const submitBooking = async (e) => {
    e.preventDefault()
    const quantity = Number(tickets)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > event.available_seats) {
      toast('Please enter a valid number of tickets.', 'error')
      return
    }
    setBooking(true)
    try {
      await api.createBooking(event.id, quantity)
      setBookingOpen(false)
      toast('Booking confirmed')
      navigate('/bookings')
    } catch (err) { toast(err.message, 'error') } finally { setBooking(false) }
  }

  if (loading) return <Loader label="Loading event" />
  if (error) return <div className="container section"><ErrorState message={error} retry={load} /></div>
  if (!event) return <div className="container section"><EmptyState title="Event not found" text="It may have been removed or has already passed." action={<Link to="/events" className="button-secondary">Browse events</Link>} /></div>

  const soldOut = event.available_seats <= 0
  const total = event.price_paise * Number(tickets || 0)
  return (
    <div className="section">
      <div className="container">
        <Link to="/events" className="inline-flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text mb-8"><ChevronLeft className="h-4 w-4" />All events</Link>
        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          <article>
            <div className="relative mb-6">
              <EventImage event={event} aspect="wide" className="h-80 rounded-lg shadow-2xl" />
              {soldOut && <div className="absolute top-4 left-4 rounded-lg border border-white/20 bg-black/40 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">Sold out</div>}
            </div>
            <div className="mb-2 flex items-center gap-2"><span className="rounded-full border border-border/50 bg-surface/50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-text-muted">{event.category}</span><span className="text-xs font-bold text-text-muted">{event.code}</span></div>
            <h1 className="h1 mb-6">{event.name}</h1>
            <dl className="grid gap-4 border-y border-border py-6">
              <div className="flex items-start gap-4"><CalendarDays className="h-5 w-5 shrink-0 text-accent mt-0.5" /><div><dt className="text-xs font-bold uppercase tracking-wider text-text-dim">Date and time</dt><dd className="mt-1 font-semibold text-text">{formatEventDate(event.date)}</dd></div></div>
              <div className="flex items-start gap-4"><MapPin className="h-5 w-5 shrink-0 text-accent mt-0.5" /><div><dt className="text-xs font-bold uppercase tracking-wider text-text-dim">Venue</dt><dd className="mt-1 font-semibold text-text">{event.venue}</dd></div></div>
              <div className="flex items-start gap-4"><Ticket className="h-5 w-5 shrink-0 text-accent mt-0.5" /><div><dt className="text-xs font-bold uppercase tracking-wider text-text-dim">Availability</dt><dd className="mt-1 font-semibold text-text">{soldOut ? 'Sold out' : `${event.available_seats} of ${event.total_seats} seats available`}</dd></div></div>
              <div className="flex items-start gap-4"><div className="h-5 w-5 shrink-0 text-accent mt-0.5">₹</div><div><dt className="text-xs font-bold uppercase tracking-wider text-text-dim">Price per ticket</dt><dd className="mt-1 font-display text-2xl font-bold text-text">{formatINR(event.price_paise)}</dd></div></div>
            </dl>
          </article>
          <aside className="border border-border rounded-lg bg-surface p-6 shadow-lg lg:sticky lg:top-24">
            <div className="mb-6"><p className="text-xs font-bold uppercase tracking-wider text-text-dim">Starting from</p><p className="mt-1 font-display text-3xl font-bold text-text">{formatINR(event.price_paise)}</p><p className="mt-1 text-xs text-text-muted">per ticket</p></div>
            <button onClick={openBooking} disabled={soldOut} className="button-primary mb-4 w-full justify-center">{soldOut ? 'Sold out' : 'Book tickets'}</button>
            <p className="text-xs text-text-muted">Secure booking. Limited seats available.</p>
          </aside>
        </div>

        <Modal open={bookingOpen} onClose={() => setBookingOpen(false)} title="Book tickets" size="max-w-md">
          <form onSubmit={submitBooking} className="space-y-5">
            <p className="text-sm text-text-muted">{event.name}</p>
            <label className="flex flex-col gap-2"><span className="label">Number of tickets</span><div className="flex items-center gap-3"><button type="button" onClick={() => setTickets(Math.max(1, Number(tickets) - 1))} disabled={tickets === 1} className="icon-button text-text-muted"><span>-</span></button><input type="number" min="1" max={event.available_seats} required className="field w-20 text-center" value={tickets} onChange={(e) => setTickets(e.target.value)} /><button type="button" onClick={() => setTickets(Math.min(event.available_seats, Number(tickets) + 1))} disabled={soldOut || Number(tickets) >= event.available_seats} className="icon-button text-text-muted"><span>+</span></button></div></label>
            <div className="border-t border-border pt-4 flex items-center justify-between"><span className="text-sm font-bold text-text-muted">Total</span><span className="font-display text-2xl font-bold text-text">{formatINR(total)}</span></div>
            <button disabled={booking} className="button-primary w-full justify-center">{booking ? 'Confirming...' : 'Confirm booking'}</button>
          </form>
        </Modal>
      </div>
    </div>
  )
}
