import { Link } from 'react-router-dom'
import { CalendarDays, ArrowUpRight } from 'lucide-react'

export default function Footer() {
  const links = [
    { label: 'Discover Events', to: '/events' },
    { label: 'My Bookings', to: '/bookings' },
    { label: 'Admin', to: '/admin' },
  ]

  return (
    <div className="container">
      <div className="grid gap-8 border-t border-border py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_auto] lg:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-white"><CalendarDays className="h-4 w-4" /></div>
            <span className="font-display text-lg font-bold tracking-tight">Evently</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-text-muted">Good plans make great stories. Find live events, gather your people, and make the evening yours.</p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-text-muted" aria-label="Footer navigation">
          {links.map((link) => (
            <Link key={link.label} to={link.to} className="hover:text-text transition">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link to="/events" className="inline-flex items-center gap-2 text-sm font-bold text-accent hover:text-accent-hover">Find an event <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <p className="border-t border-border py-5 text-xs text-text-dim">© {new Date().getFullYear()} Evently. Every great night starts somewhere.</p>
    </div>
  )
}