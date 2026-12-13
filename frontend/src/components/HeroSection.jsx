import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react'
import EventImage from './EventImage'

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div className="absolute inset-0 page-grain opacity-30" />
      <div className="container relative grid min-h-[580px] items-center gap-12 py-16 sm:py-20 lg:min-h-[690px] lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:py-24">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-accent"><Sparkles className="h-3.5 w-3.5" />Find your next moment</div>
          <h1 className="h1 text-balance mb-6 max-w-xl">Make a night <span className="font-normal italic text-accent">of it.</span></h1>
          <p className="lead mb-9 max-w-lg">Live music, big ideas, and nights worth remembering. Find your crowd and book the seat that feels right.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/events" className="button-primary justify-center sm:justify-start">Explore events <ArrowRight className="h-4 w-4" /></Link>
            <a href="#featured-events" className="button-secondary justify-center sm:justify-start">See what’s on <ArrowDownRight className="h-4 w-4" /></a>
          </div>
          <div className="mt-12 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-text-dim"><span className="h-px w-9 bg-accent" />A little less scrolling. A lot more living.</div>
        </div>
        <div className="relative mx-auto w-full max-w-[650px] lg:mr-0">
          <div className="absolute -inset-4 rotate-2 rounded-xl border border-accent/20" />
          <div className="relative overflow-hidden rounded-lg border border-border bg-bg shadow-2xl">
            <EventImage event={{ name: 'Live music', category: 'Music' }} aspect="wide" className="h-[300px] sm:h-[390px] lg:h-[450px] rounded-none border-0" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 sm:p-7">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-white/70">Out there, together</p><p className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">The night is yours.</p></div>
              <span className="hidden rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur sm:inline-flex">Discover experiences</span>
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2 text-xs font-semibold uppercase tracking-wider text-text-dim"><span className="text-accent">01</span><span>Find a moment worth making</span></div>
        </div>
      </div>
    </section>
  )
}