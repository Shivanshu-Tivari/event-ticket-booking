import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { api } from '../services/api'
import EventCard from '../components/EventCard'
import { EmptyState, ErrorState, Loader } from '../components/States'

const CATEGORIES = ['Music', 'Comedy', 'Theatre', 'Sports', 'Tech', 'Food', 'Art', 'Wellness']

export default function DiscoverPage() {
  const [searchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({ name: '', venue: '', category: searchParams.get('category') || '', date_from: '', date_to: '', min_price_paise: '', max_price_paise: '' })

  const load = async () => {
    setLoading(true); setError('')
    try { setEvents(await api.events()) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  useEffect(() => {
    const category = searchParams.get('category')
    const initialLoad = async () => {
      setLoading(true)
      setError('')
      try { setEvents(category ? await api.searchEvents({ category }) : await api.events()) } catch (err) { setError(err.message) } finally { setLoading(false) }
    }
    initialLoad()
  }, [searchParams])

  const search = async (e) => {
    e?.preventDefault()
    setLoading(true); setError('')
    try { setEvents(Object.values(filters).some((v) => v !== '') ? await api.searchEvents(filters) : await api.events()) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const clear = () => {
    setFilters({ name: '', venue: '', category: '', date_from: '', date_to: '', min_price_paise: '', max_price_paise: '' })
    load()
  }

  const chooseCategory = async (category) => {
    const next = { ...filters, category: filters.category === category ? '' : category }
    setFilters(next)
    setLoading(true)
    setError('')
    try { setEvents(Object.values(next).some((value) => value !== '') ? await api.searchEvents(next) : await api.events()) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const hasFilters = Object.values(filters).some((v) => v !== '')

  return (
    <div className="section">
      <div className="container">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Curated live events</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl text-text">Find your next night out.</h1>
          <p className="mt-4 text-lg text-text-muted max-w-xl">Explore concerts, talks, shows, and gatherings happening near you.</p>
        </div>

        <section className="rounded-lg border border-border bg-surface p-5 sm:p-6 mb-12 shadow-lg">
          <form onSubmit={search} className="grid gap-3 sm:gap-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr] lg:grid-cols-[1fr_1fr_auto_auto]">
              <label className="relative"><span className="sr-only">Event name</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-dim" /><input className="field pl-10" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} placeholder="Search event name" /></label>
              <label><span className="sr-only">Venue</span><input className="field" value={filters.venue} onChange={(e) => setFilters({ ...filters, venue: e.target.value })} placeholder="Venue" /></label>
              {filtersOpen && (
                <>
                  <label><span className="label">Category</span><input className="field" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} placeholder="Music, Comedy..." /></label>
                  <label><span className="label">From date</span><input type="date" className="field" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} /></label>
                  <label><span className="label">To date</span><input type="date" className="field" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} /></label>
                  <div className="flex flex-col gap-1"><span className="label">Price (₹)</span><div className="grid grid-cols-2 gap-2"><input type="number" min="0" className="field" value={filters.min_price_paise ? Number(filters.min_price_paise) / 100 : ''} onChange={(e) => setFilters({ ...filters, min_price_paise: e.target.value ? Math.round(Number(e.target.value) * 100) : '' })} placeholder="Min" /><input type="number" min="0" className="field" value={filters.max_price_paise ? Number(filters.max_price_paise) / 100 : ''} onChange={(e) => setFilters({ ...filters, max_price_paise: e.target.value ? Math.round(Number(e.target.value) * 100) : '' })} placeholder="Max" /></div></div>
                </>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-end sm:justify-start lg:justify-end">
              <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className="button-secondary px-4 sm:px-6" aria-expanded={filtersOpen}><SlidersHorizontal className="h-4 w-4" /><span className="hidden sm:inline ml-2">{filtersOpen ? 'Hide filters' : 'Filters'}</span></button>
              <button className="button-primary px-6">Search</button>
            </div>
            {hasFilters && <button type="button" onClick={clear} className="mt-3 sm:mt-0 text-sm font-bold text-text-muted underline decoration-accent/40 hover:decoration-accent transition">Clear filters</button>}
          </form>
        </section>

        <div className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" aria-label="Quick category filters">
          {CATEGORIES.map((category) => <button key={category} type="button" onClick={() => chooseCategory(category)} aria-pressed={filters.category === category} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${filters.category === category ? 'border-accent bg-accent text-white' : 'border-border bg-surface text-text-muted hover:border-accent/60 hover:text-text'}`}>{category}</button>)}
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-accent">Now showing</p><h2 className="mt-1 font-display text-2xl font-bold text-text">Upcoming events</h2></div><span className="text-sm text-text-muted">{events.length} events</span></div>

        {loading ? <div className="flex justify-center py-20"><Loader label="Finding events" /></div> : error ? <div className="flex justify-center"><ErrorState message={error} retry={load} /></div> : events.length === 0 ? <div className="flex justify-center"><EmptyState title="No events match" text="Try changing your search or filters." action={<button onClick={clear} className="button-secondary">Clear search</button>} /></div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>}
      </div>
    </div>
  )
}
