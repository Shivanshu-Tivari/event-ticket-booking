import { CalendarDays, Ticket, CheckCircle2 } from 'lucide-react'

const STEPS = [
  { num: '01', title: 'Browse events', desc: 'Explore curated concerts, shows, and gatherings near you.', icon: CalendarDays },
  { num: '02', title: 'Reserve your seat', desc: 'Pick your tickets and complete the secure booking in seconds.', icon: Ticket },
  { num: '03', title: 'Enjoy the event', desc: 'Your booking is confirmed. Keep your booking details handy for the event.', icon: CheckCircle2 },
]

export default function HowItWorks() {
  return (
    <section className="section bg-surface">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="h2 mb-4">How it works</h2>
          <p className="lead mx-auto">From discovery to your seat, in three simple steps.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-10 max-w-4xl mx-auto">
          {STEPS.map((step) => (
            <div key={step.num} className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-white"><step.icon className="h-6 w-6" /></div>
                <span className="text-xs font-bold uppercase tracking-wider text-text-dim">{step.num}</span>
              </div>
              <h3 className="font-bold text-lg">{step.title}</h3>
              <p className="text-text-muted leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}