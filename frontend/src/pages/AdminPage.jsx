import { useEffect, useState } from 'react'
import { CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { api, formatINR } from '../services/api'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { formatEventDate } from '../components/EventCard'

const emptyEvent = { code: '', name: '', venue: '', category: '', date: '', price_paise: '', total_seats: '' }

function toDateTimeLocal(value) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16)
}

export default function AdminPage() {
  const { toast } = useToast()
  const [dashboard, setDashboard] = useState(null)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyEvent)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [seatTarget, setSeatTarget] = useState(null)
  const [additionalSeats, setAdditionalSeats] = useState(1)

  const load = async () => {
    setLoading(true); setError('')
    try { const [dash, eventData] = await Promise.all([api.adminDashboard(), api.events()]); setDashboard(dash); setEvents(eventData) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(emptyEvent); setFormOpen(true) }
  const openEdit = (event) => { setEditing(event); setForm({ code: event.code, name: event.name, venue: event.venue, category: event.category, date: toDateTimeLocal(event.date), price_paise: event.price_paise / 100, total_seats: event.total_seats }); setFormOpen(true) }

  const submitEvent = async (submitEvent) => {
    submitEvent.preventDefault(); setSubmitting(true)
    const payload = { code: form.code, name: form.name, venue: form.venue, category: form.category, date: new Date(form.date).toISOString(), price_paise: Math.round(Number(form.price_paise) * 100), total_seats: Number(form.total_seats) }
    try {
      if (editing) await api.updateEvent(editing.id, payload)
      else await api.createEvent(payload)
      toast(editing ? 'Event updated' : 'Event created')
      setFormOpen(false); await load()
    } catch (err) { toast(err.message, 'error') } finally { setSubmitting(false) }
  }

  const removeEvent = async () => {
    setSubmitting(true)
    try { await api.deleteEvent(deleteTarget.id); toast('Event deleted'); setDeleteTarget(null); await load() } catch (err) { toast(err.message, 'error') } finally { setSubmitting(false) }
  }

  const addSeats = async (submitEvent) => {
    submitEvent.preventDefault(); setSubmitting(true)
    try { await api.addSeats(seatTarget.id, Number(additionalSeats)); toast('Seats added'); setSeatTarget(null); await load() } catch (err) { toast(err.message, 'error') } finally { setSubmitting(false) }
  }

  if (loading) return <Loader label="Loading admin dashboard" />
  if (error) return <div className="mx-auto max-w-7xl px-4"><ErrorState message={error} retry={load} /></div>

  const totalSeats = events.reduce((sum, event) => sum + event.total_seats, 0)
  const availableSeats = events.reduce((sum, event) => sum + event.available_seats, 0)

  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10"><div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase text-amber-dark">Administration</p><h1 className="mt-1 font-display text-4xl font-bold">Event manager</h1></div><button onClick={openCreate} className="button-primary"><CalendarPlus className="h-4 w-4" />Create event</button></div>
    <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4"><div className="rounded-lg border border-ink/10 bg-white p-4"><p className="text-xs font-bold uppercase text-ink/40">Events</p><p className="mt-2 font-display text-3xl font-bold">{events.length}</p></div><div className="rounded-lg border border-ink/10 bg-white p-4"><p className="text-xs font-bold uppercase text-ink/40">Total seats</p><p className="mt-2 font-display text-3xl font-bold">{totalSeats}</p></div><div className="rounded-lg border border-ink/10 bg-white p-4"><p className="text-xs font-bold uppercase text-ink/40">Available</p><p className="mt-2 font-display text-3xl font-bold">{availableSeats}</p></div><div className="rounded-lg border border-ink/10 bg-white p-4"><p className="text-xs font-bold uppercase text-ink/40">Admin</p><p className="mt-2 truncate text-sm font-bold">{dashboard?.admin}</p></div></section>
    <section className="mt-8"><div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl font-bold">Upcoming events</h2><span className="text-sm text-ink/50">{events.length} total</span></div>{events.length === 0 ? <EmptyState title="No events" text="Create the first event to open ticket sales." action={<button onClick={openCreate} className="button-primary">Create event</button>} /> : <div className="overflow-x-auto rounded-lg border border-ink/10 bg-white"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-ink/10 bg-warm/50 text-xs uppercase text-ink/50"><tr><th className="px-4 py-3">Event</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Seats</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody>{events.map((event) => <tr key={event.id} className="border-b border-ink/10 last:border-0"><td className="px-4 py-4"><p className="font-bold">{event.name}</p><p className="mt-1 text-xs text-ink/50">{event.code} · {event.venue}</p></td><td className="px-4 py-4 text-ink/70">{formatEventDate(event.date)}</td><td className="px-4 py-4 font-semibold">{formatINR(event.price_paise)}</td><td className="px-4 py-4"><span className="font-bold">{event.available_seats}</span><span className="text-ink/50"> / {event.total_seats}</span></td><td className="px-4 py-4"><div className="flex justify-end gap-1"><button className="icon-button" onClick={() => { setSeatTarget(event); setAdditionalSeats(1) }} aria-label={`Add seats to ${event.name}`} title="Add seats"><Plus className="h-4 w-4" /></button><button className="icon-button" onClick={() => openEdit(event)} aria-label={`Edit ${event.name}`} title="Edit event"><Pencil className="h-4 w-4" /></button><button className="icon-button text-red-600" onClick={() => setDeleteTarget(event)} aria-label={`Delete ${event.name}`} title="Delete event"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}</section>

    <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit event' : 'Create event'} size="max-w-2xl"><form onSubmit={submitEvent} className="grid gap-4 sm:grid-cols-2"><label><span className="label">Event code</span><input required className="field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label><label><span className="label">Event name</span><input required className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label><span className="label">Venue</span><input required className="field" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></label><label><span className="label">Category</span><input required className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label><label><span className="label">Date and time</span><input type="datetime-local" required className="field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label><span className="label">Price (₹)</span><input type="number" min="0" step="0.01" required className="field" value={form.price_paise} onChange={(e) => setForm({ ...form, price_paise: e.target.value })} /></label><label><span className="label">Total seats</span><input type="number" min="0" required className="field" value={form.total_seats} onChange={(e) => setForm({ ...form, total_seats: e.target.value })} /></label><div className="flex items-end justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setFormOpen(false)} className="button-secondary">Cancel</button><button disabled={submitting} className="button-primary">{submitting ? 'Saving...' : editing ? 'Save changes' : 'Create event'}</button></div></form></Modal>
    <Modal open={Boolean(seatTarget)} onClose={() => setSeatTarget(null)} title="Add seats"><form onSubmit={addSeats}><p className="text-sm text-ink/60">{seatTarget?.name}</p><label className="mt-4 block"><span className="label">Additional seats</span><input type="number" min="1" required className="field" value={additionalSeats} onChange={(e) => setAdditionalSeats(e.target.value)} /></label><button disabled={submitting} className="button-primary mt-5 w-full justify-center">{submitting ? 'Adding...' : 'Add seats'}</button></form></Modal>
    <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete event"><p className="text-sm text-ink/70">Delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setDeleteTarget(null)} className="button-secondary">Cancel</button><button onClick={removeEvent} disabled={submitting} className="button-danger">{submitting ? 'Deleting...' : 'Delete event'}</button></div></Modal>
  </div>
}
