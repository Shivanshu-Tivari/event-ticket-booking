import { useState } from 'react'

const CATEGORY_IMAGES = {
  music: 'photo-1506157786151-b8491531f063',
  comedy: 'photo-1524368535928-5b5e00ddc76b',
  theatre: 'photo-1503095396549-807759245b35',
  sports: 'photo-1461896836934-ffe607ba8211',
  tech: 'photo-1540575467063-178a50c2df87',
  food: 'photo-1555939594-58d7cb561ad1',
  art: 'photo-1577083552431-6e5fd01aa342',
  wellness: 'photo-1545389336-cf090694435e',
}

const CATEGORY_COLORS = {
  music: '#783d32', comedy: '#87513f', theatre: '#80613b', sports: '#38634c',
  tech: '#42626a', food: '#814b36', art: '#795048', wellness: '#49715f',
}

const CATEGORY_ALIASES = { technology: 'tech', performing: 'theatre' }

const CATEGORY_ICONS = {
  Music: '🎵',
  Comedy: '🎭',
  Theatre: '🎭',
  Sports: '⚽',
  Tech: '💻',
  Food: '🍽️',
  Art: '🎨',
  Wellness: '🧘',
}

export default function EventImage({ event, className = '', aspect = 'square' }) {
  const rawCategory = (event?.category || 'music').toLowerCase()
  const category = CATEGORY_ALIASES[rawCategory] || rawCategory
  const imageId = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.music
  const [failed, setFailed] = useState(false)
  const icon = CATEGORY_ICONS[category.charAt(0).toUpperCase() + category.slice(1)] || '🎫'
  const ratio = aspect === 'wide' ? '16/9' : aspect === 'tall' ? '3/4' : '1/1'
  return (
    <div className={`relative isolate overflow-hidden rounded-lg border border-border bg-surface ${className}`} style={{ aspectRatio: ratio }}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(140deg, ${CATEGORY_COLORS[category] || CATEGORY_COLORS.music}, #171b18 90%)` }} />
      {!failed && <img src={`https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=1200&q=85`} alt={event?.name ? `${event.name} event` : `${event?.category || 'Live'} event`} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
      {failed && <div className="absolute inset-0 grid place-items-center text-4xl opacity-85" aria-hidden="true">{icon}</div>}
    </div>
  )
}