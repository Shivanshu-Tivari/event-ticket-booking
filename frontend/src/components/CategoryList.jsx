import { Link } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'
import EventImage from './EventImage'

const CATEGORIES = ['Music', 'Comedy', 'Theatre', 'Sports', 'Tech', 'Food', 'Art', 'Wellness']

export default function CategoryList() {
  const [searchParams] = useSearchParams()
  const active = searchParams.get('category') || ''

  return (
    <section className="section">
      <div className="container">
        <div className="flex items-center justify-between mb-8">
          <h2 className="h2">Explore by category</h2>
          <Link to="/events" className="text-sm font-bold text-accent hover:text-accent-hover transition">View all</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => {
            const selected = active.toLowerCase() === cat.toLowerCase()
            return (
              <Link
                key={cat}
                to={`/events?category=${encodeURIComponent(cat)}`}
                className={`group overflow-hidden rounded-lg border bg-surface transition hover:-translate-y-1 hover:border-accent/60 ${selected ? 'border-accent' : 'border-border'}`}
              >
                <div className="relative h-24 overflow-hidden">
                  <EventImage event={{ category: cat }} aspect="wide" className="h-full rounded-none border-0 transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute bottom-2 left-3 text-lg drop-shadow" aria-hidden="true">{categoryIcon(cat)}</span>
                </div>
                <p className={`px-3 py-3 text-left text-sm font-bold ${selected ? 'text-accent' : 'text-text'}`}>{cat}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function categoryIcon(cat) {
  const map = { Music: '🎵', Comedy: '🎭', Theatre: '🎭', Sports: '⚽', Tech: '💻', Food: '🍽️', Art: '🎨', Wellness: '🧘' }
  return map[cat] || '🎫'
}