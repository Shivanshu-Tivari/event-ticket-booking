import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatINR } from '../services/api'

export function formatEventDate(date) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}

export default function EventCard({ event }) {
  const soldOut = event.available_seats <= 0
  return (
    <article className="group overflow-hidden border-b border-ink/10 pb-5 sm:border sm:rounded-lg sm:bg-white sm:p-4 sm:pb-5">
      <div className="mb-4 flex items-center justify-between"><span className="rounded-full bg-amber/15 px-2.5 py-1 text-xs font-bold uppercase text-amber-dark">{event.category}</span><span className="text-sm font-bold">{formatINR(event.price_paise)}</span></div>
      <h2 className="font-display text-xl font-bold leading-tight"><Link to={`/events/${event.id}`} className="hover:text-emerald">{event.name}</Link></h2>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink/40">{event.code}</p>
      <dl className="mt-5 space-y-2 text-sm text-ink/70">
        <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-emerald" /><span>{formatEventDate(event.date)}</span></div>
        <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald" /><span>{event.venue}</span></div>
        <div className="flex items-center gap-2"><Ticket className="h-4 w-4 text-emerald" /><span>{soldOut ? 'Sold out' : `${event.available_seats} seats available`}</span></div>
      </dl>
      <Link to={`/events/${event.id}`} className="button-primary mt-5 w-full justify-center">View event</Link>
    </article>
  )
}
