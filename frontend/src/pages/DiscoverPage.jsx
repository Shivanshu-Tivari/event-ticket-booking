import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { api } from '../services/api'
import EventCard from '../components/EventCard'
import { EmptyState, ErrorState, Loader } from '../components/States'

export default function DiscoverPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', date_from: '', date_to: '', min_price_paise: '', max_price_paise: '' })

  const load = async () => {
    setLoading(true); setError('')
    try { setEvents(await api.events()) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const search = async (event) => {
    event?.preventDefault()
    setLoading(true); setError('')
    try {
      const hasFilters = Object.values(filters).some((value) => value !== '')
      setEvents(hasFilters ? await api.searchEvents(filters) : await api.events())
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const clear = () => {
    setFilters({ name: '', venue: '', category: '', date_from: '', date_to: '', min_price_paise: '', max_price_paise: '' })
    load()
  }

  return (
    <>
      <section className="border-b border-ink/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-xs font-bold uppercase text-emerald">Curated live events</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold leading-[1.05] sm:text-6xl">Find your next night out.</h1>
          <p className="mt-4 max-w-xl text-base text-ink/60">Explore concerts, talks, shows, and gatherings happening near you.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        <form onSubmit={search} className="rounded-lg border border-ink/10 bg-white p-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <label className="relative"><span className="sr-only">Event name</span><Search className="absolute left-3 top-3 h-5 w-5 text-ink/40" /><input className="field pl-10" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} placeholder="Search event name" /></label>
            <label><span className="sr-only">Venue</span><input className="field" value={filters.venue} onChange={(e) => setFilters({ ...filters, venue: e.target.value })} placeholder="Venue" /></label>
            <div className="flex gap-2"><button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className="button-secondary px-3" aria-expanded={filtersOpen}><SlidersHorizontal className="h-4 w-4" /><span className="hidden sm:inline">Filters</span></button><button className="button-primary flex-1 justify-center sm:flex-none">Search</button></div>
          </div>
          {filtersOpen && <div className="mt-3 grid gap-3 border-t border-ink/10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <label><span className="label">Category</span><input className="field" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} placeholder="Music, Comedy..." /></label>
            <label><span className="label">From date</span><input type="date" className="field" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} /></label>
            <label><span className="label">To date</span><input type="date" className="field" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} /></label>
            <div><span className="label">Price (₹)</span><div className="grid grid-cols-2 gap-2"><input type="number" min="0" className="field" value={filters.min_price_paise ? Number(filters.min_price_paise) / 100 : ''} onChange={(e) => setFilters({ ...filters, min_price_paise: e.target.value ? Math.round(Number(e.target.value) * 100) : '' })} placeholder="Min" /><input type="number" min="0" className="field" value={filters.max_price_paise ? Number(filters.max_price_paise) / 100 : ''} onChange={(e) => setFilters({ ...filters, max_price_paise: e.target.value ? Math.round(Number(e.target.value) * 100) : '' })} placeholder="Max" /></div></div>
          </div>}
          {(Object.values(filters).some((value) => value !== '')) && <button type="button" onClick={clear} className="mt-3 text-sm font-bold text-ink/60 underline">Clear filters</button>}
        </form>

        <div className="mb-5 mt-8 flex items-end justify-between"><div><p className="text-xs font-bold uppercase text-amber-dark">Now showing</p><h2 className="mt-1 font-display text-2xl font-bold">Upcoming events</h2></div><span className="text-sm text-ink/50">{events.length} events</span></div>
        {loading ? <Loader label="Finding events" /> : error ? <ErrorState message={error} retry={load} /> : events.length === 0 ? <EmptyState title="No events match" text="Try changing your search or filters." action={<button onClick={clear} className="button-secondary">Clear search</button>} /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>}
      </section>
    </>
  )
}
