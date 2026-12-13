const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status, detail) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function usefulMessage(status, detail) {
  const detailMessage = typeof detail === 'string' ? detail : detail?.[0]?.msg
  if (detailMessage) return detailMessage
  if (status === 401) return 'Please sign in again.'
  if (status === 403) return 'You do not have permission to do this.'
  if (status === 404) return 'We could not find that resource.'
  if (status === 409) return 'This action conflicts with the current state.'
  if (status === 422) return 'Please check the information you entered.'
  return 'Something went wrong. Please try again.'
}

async function request(path, options = {}) {
  const token = localStorage.getItem('evently_token')
  const headers = new Headers(options.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0)
  }

  let data = null
  const text = await response.text()
  if (text) {
    try { data = JSON.parse(text) } catch { data = text }
  }

  if (!response.ok) {
    const detail = data?.detail ?? data
    throw new ApiError(usefulMessage(response.status, detail), response.status, detail)
  }
  return data
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  login: async (email, password) => {
    const body = new URLSearchParams({ username: email, password })
    return request('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
  },
  me: () => request('/auth/me'),
  adminDashboard: () => request('/admin/dashboard'),
  events: () => request('/events'),
  searchEvents: (params) => request(`/events/search?${new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '' && value != null))}`),
  createEvent: (payload) => request('/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  updateEvent: (id, payload) => request(`/events/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) => request(`/events/${id}/add-seats`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seats }) }),
  createBooking: (eventId, tickets) => request('/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: eventId, tickets }) }),
  myBookings: () => request('/bookings/me'),
  cancelBooking: (bookingId) => request(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
}

export const formatINR = (paise) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((paise || 0) / 100)
