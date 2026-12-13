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
  if (error) return <div className="container section"><ErrorState message={error} retry={load} /></div>

  const totalSeats = events.reduce((sum, event) => sum + event.total_seats, 0)
  const availableSeats = events.reduce((sum, event) => sum + event.available_seats, 0)

  return (
    <div className="section">
      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent">Administration</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-text">Event manager</h1>
          </div>
          <button onClick={openCreate} className="button-primary"><CalendarPlus className="h-4 w-4" />Create event</button>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-12">
          <div className="card"><p className="text-xs font-bold uppercase tracking-wider text-text-dim">Events</p><p className="mt-2 font-display text-3xl font-bold text-text">{events.length}</p></div>
          <div className="card"><p className="text-xs font-bold uppercase tracking-wider text-text-dim">Total seats</p><p className="mt-2 font-display text-3xl font-bold text-text">{totalSeats}</p></div>
          <div className="card"><p className="text-xs font-bold uppercase tracking-wider text-text-dim">Available</p><p className="mt-2 font-display text-3xl font-bold text-text">{availableSeats}</p></div>
          <div className="card"><p className="text-xs font-bold uppercase tracking-wider text-text-dim">Administrator</p><p className="mt-2 truncate text-sm font-bold text-text">{dashboard?.admin}</p></div>
        </section>

        <section className="card overflow-hidden">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-text">Upcoming events</h2>
              <span className="text-xs text-text-muted">{events.length} total</span>
            </div>
          </div>
          {events.length === 0 ? (
            <div className="py-16 flex justify-center"><EmptyState title="No events" text="Create the first event to open ticket sales." action={<button onClick={openCreate} className="button-primary">Create event</button>} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/50 text-xs uppercase text-text-dim">
                    <th className="px-6 py-4">Event</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Seats</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => {
                    const availability = event.total_seats > 0 ? event.available_seats / event.total_seats : 0
                    return (
                      <tr key={event.id} className="border-b border-border last:border-0 group">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-text">{event.name}</div>
                          <div className="mt-1 text-xs text-text-muted">{event.code} · {event.venue}</div>
                        </td>
                        <td className="px-6 py-4 text-text-muted">{formatEventDate(event.date)}</td>
                        <td className="px-6 py-4 font-semibold text-text">{formatINR(event.price_paise)}</td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-text">{event.available_seats}</div>
                          <div className="text-xs text-text-muted">{event.available_seats} / {event.total_seats}</div>
                          <div className="mt-2 h-1 w-full bg-border rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${availability > 0.5 ? 'bg-accent' : availability > 0.2 ? 'bg-warn' : 'bg-danger'}`} style={{ width: `${Math.min(100, availability * 100)}%` }} />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => { setSeatTarget(event); setAdditionalSeats(1) }} className="icon-button text-text-muted hover:text-accent transition" aria-label={`Add seats to ${event.name}`} title="Add seats"><Plus className="h-4 w-4" /></button>
                            <button onClick={() => openEdit(event)} className="icon-button text-text-muted hover:text-accent transition" aria-label={`Edit ${event.name}`} title="Edit event"><Pencil className="h-4 w-4" /></button>
                            <button onClick={() => setDeleteTarget(event)} className="icon-button text-danger hover:bg-danger/10 transition" aria-label={`Delete ${event.name}`} title="Delete event"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit event' : 'Create event'} size="max-w-2xl">
        <form onSubmit={submitEvent} className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2"><span className="label">Event code</span><input required className="field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CONCERT-2025" /></label>
          <label className="flex flex-col gap-2"><span className="label">Event name</span><input required className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Live Jazz Night" /></label>
          <label className="flex flex-col gap-2"><span className="label">Venue</span><input required className="field" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="e.g. Grand Hall" /></label>
          <label className="flex flex-col gap-2"><span className="label">Category</span><input required className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Music" /></label>
          <label className="flex flex-col gap-2 sm:col-span-2"><span className="label">Date and time</span><input type="datetime-local" required className="field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label className="flex flex-col gap-2"><span className="label">Price (₹)</span><input type="number" min="0" step="0.01" required className="field" value={form.price_paise} onChange={(e) => setForm({ ...form, price_paise: e.target.value })} placeholder="0.00" /><span className="mt-1 block text-xs text-text-muted">Stored as integer paise</span></label>
          <label className="flex flex-col gap-2"><span className="label">Total seats</span><input type="number" min="0" required className="field" value={form.total_seats} onChange={(e) => setForm({ ...form, total_seats: e.target.value })} /></label>
          <div className="flex items-end justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setFormOpen(false)} className="button-secondary">Cancel</button>
            <button disabled={submitting} className="button-primary">{submitting ? 'Saving...' : editing ? 'Save changes' : 'Create event'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(seatTarget)} onClose={() => setSeatTarget(null)} title="Add seats" size="max-w-md">
        <form onSubmit={addSeats} className="space-y-5">
          <p className="text-sm text-text-muted">{seatTarget?.name}</p>
          <div className="border-t border-border pt-4 flex items-center justify-between text-sm">
            <span className="text-text-muted">Current available seats</span>
            <span className="font-bold text-text">{seatTarget?.available_seats ?? 0}</span>
          </div>
          <label className="flex flex-col gap-2"><span className="label">Additional seats</span><input type="number" min="1" required className="field" value={additionalSeats} onChange={(e) => setAdditionalSeats(e.target.value)} /></label>
          <button disabled={submitting} className="button-primary w-full justify-center">{submitting ? 'Adding...' : 'Add seats'}</button>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete event" size="max-w-md">
        <div className="space-y-4">
          <p className="text-sm text-text-muted">Delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteTarget(null)} className="button-secondary">Keep event</button>
            <button type="button" onClick={removeEvent} disabled={submitting} className="button-danger">{submitting ? 'Deleting...' : 'Delete event'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
