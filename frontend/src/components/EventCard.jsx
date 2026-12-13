import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatINR } from '../services/api'
import EventImage from './EventImage'

export function formatEventDate(date) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}

export default function EventCard({ event }) {
  const soldOut = event.available_seats <= 0
  const started = new Date(event.date).getTime() <= new Date().getTime()
  const availability = started ? 'Event started' : soldOut ? 'Sold out' : `${event.available_seats} seats left`
  return (
    <article className="card group overflow-hidden p-0">
      <div className="relative">
        <EventImage event={event} aspect="wide" className="h-52 rounded-none border-0 transition duration-500 group-hover:brightness-105" />
        {(soldOut || started) && (
          <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">{started ? 'Already started' : 'Sold out'}</div>
        )}
        <span className="absolute top-3 right-3 rounded-lg border border-white/20 bg-black/40 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">{formatINR(event.price_paise)}</span>
      </div>
      <div className="p-5 sm:p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="rounded-full border border-border/50 bg-surface/50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-text-muted group-hover:text-accent transition">{event.category}</span>
        <span className="max-w-[45%] truncate text-xs font-bold uppercase tracking-wider text-text-dim">{event.code}</span>
      </div>
      <h2 className="font-display text-xl font-bold leading-tight mb-1">
        <Link to={`/events/${event.id}`} className="text-text hover:text-accent transition">{event.name}</Link>
      </h2>
      <dl className="mt-4 space-y-2 text-sm text-text-muted">
        <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0 text-accent/60" /><span>{formatEventDate(event.date)}</span></div>
        <div className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-accent/60" /><span>{event.venue}</span></div>
        <div className="flex items-center gap-2"><Ticket className="h-4 w-4 shrink-0 text-accent/60" /><span>{availability}</span></div>
      </dl>
      <Link to={`/events/${event.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-accent transition group-hover:gap-3">Explore event <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  )
}
