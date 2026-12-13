import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { api, formatINR } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import { EmptyState, ErrorState, Loader } from '../components/States'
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

  const submitBooking = async (eventSubmit) => {
    eventSubmit.preventDefault(); setBooking(true)
    try {
      await api.createBooking(event.id, Number(tickets))
      setBookingOpen(false)
      toast('Booking confirmed')
      navigate('/bookings')
    } catch (err) { toast(err.message, 'error') } finally { setBooking(false) }
  }

  if (loading) return <Loader label="Loading event" />
  if (error) return <div className="mx-auto max-w-5xl px-4 sm:px-6"><ErrorState message={error} retry={load} /></div>
  if (!event) return <div className="mx-auto max-w-5xl px-4 sm:px-6"><EmptyState title="Event not found" text="It may have been removed or has already passed." action={<Link to="/" className="button-secondary">Back to events</Link>} /></div>

  const soldOut = event.available_seats <= 0
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to="/" className="text-sm font-bold text-ink/60 hover:text-ink">← All events</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_340px]">
        <article>
          <div className="mb-5 flex items-center gap-2"><span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-bold uppercase text-amber-dark">{event.category}</span><span className="text-xs font-bold uppercase text-ink/40">{event.code}</span></div>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{event.name}</h1>
          <dl className="mt-8 space-y-4 border-y border-ink/10 py-5">
            <div className="flex gap-3"><CalendarDays className="h-5 w-5 shrink-0 text-emerald" /><div><dt className="text-xs font-bold uppercase text-ink/40">Date and time</dt><dd className="mt-1 font-semibold">{formatEventDate(event.date)}</dd></div></div>
            <div className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-emerald" /><div><dt className="text-xs font-bold uppercase text-ink/40">Venue</dt><dd className="mt-1 font-semibold">{event.venue}</dd></div></div>
            <div className="flex gap-3"><Ticket className="h-5 w-5 shrink-0 text-emerald" /><div><dt className="text-xs font-bold uppercase text-ink/40">Availability</dt><dd className="mt-1 font-semibold">{soldOut ? 'Sold out' : `${event.available_seats} of ${event.total_seats} seats available`}</dd></div></div>
          </dl>
        </article>
        <aside className="h-fit rounded-lg border border-ink/10 bg-white p-5 lg:sticky lg:top-24">
          <p className="text-sm text-ink/60">Starting from</p><p className="mt-1 font-display text-3xl font-bold">{formatINR(event.price_paise)}</p><p className="mt-1 text-xs text-ink/50">per ticket</p>
          <button onClick={openBooking} disabled={soldOut} className="button-primary mt-6 w-full justify-center">{soldOut ? 'Sold out' : 'Book tickets'}</button>
        </aside>
      </div>
      <Modal open={bookingOpen} onClose={() => setBookingOpen(false)} title="Book tickets">
        <form onSubmit={submitBooking}><p className="text-sm text-ink/60">{event.name}</p><label className="mt-5 block"><span className="label">Number of tickets</span><input type="number" min="1" max={event.available_seats} required className="field" value={tickets} onChange={(e) => setTickets(e.target.value)} /></label><div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4"><span className="text-sm font-bold">Total</span><span className="font-display text-2xl font-bold">{formatINR(event.price_paise * Number(tickets || 0))}</span></div><button disabled={booking} className="button-primary mt-5 w-full justify-center">{booking ? 'Confirming...' : 'Confirm booking'}</button></form>
      </Modal>
    </div>
  )
}
