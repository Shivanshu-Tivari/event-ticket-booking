import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { api } from '../services/api'
import EventCard from '../components/EventCard'
import HeroSection from '../components/HeroSection'
import CategoryList from '../components/CategoryList'
import HowItWorks from '../components/HowItWorks'
import { Loader } from '../components/States'

export default function HomePage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.events()
      .then(setEvents)
      .catch(() => setError('Unable to load featured events.'))
      .finally(() => setLoading(false))
  }, [])

  const featured = events.slice(0, 6)

  return (
    <>
      <HeroSection />
      <section id="featured-events" className="section">
        <div className="container">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
            <div>
              <h2 className="h2">Featured events</h2>
              <p className="text-text-muted">Handpicked experiences worth attending.</p>
            </div>
            <Link to="/events" className="text-sm font-bold text-accent hover:text-accent-hover flex items-center gap-1 transition">
              Browse all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? <Loader label="Loading featured events" /> : error ? <p className="rounded-lg border border-danger/20 bg-danger/5 p-5 text-sm text-danger">{error}</p> : featured.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.map((event) => <EventCard key={event.id} event={event} />)}</div> : <div className="rounded-lg border border-border bg-surface p-7 sm:p-9"><p className="font-display text-xl font-bold text-text">The calendar is open.</p><p className="mt-2 max-w-xl text-sm leading-6 text-text-muted">There are no upcoming events listed just yet. Check back soon or browse categories to find what you’re looking for.</p><Link to="/events" className="button-secondary mt-5">Browse all events</Link></div>}
        </div>
      </section>
      <CategoryList />
      <HowItWorks />
      <section className="section border-y border-border">
        <div className="container">
          <div className="rounded-lg border border-border bg-surface p-7 text-center sm:p-10 lg:p-16">
            <h2 className="h2 mb-4">Ready to book your next night out?</h2>
            <p className="lead mb-8 mx-auto">Discover events, reserve tickets, and manage your bookings—all in one place.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/events" className="button-primary">Explore Events</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}