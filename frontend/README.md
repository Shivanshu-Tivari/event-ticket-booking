# Evently Frontend

React 19 frontend for the Event Ticket Booking System.

## Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://127.0.0.1:5173

Backend: http://127.0.0.1:8000

## Environment

Copy `.env.example` to `.env` when a non-proxy API base is needed:

```env
VITE_API_BASE_URL=/api
```

The Vite development proxy forwards `/api` to `http://127.0.0.1:8000`.

## Scripts

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

## Features

- Event discovery, search, filters, detail view, and ticket booking
- JWT login and registration
- Protected My Bookings page and booking cancellation
- Admin-only event create, edit, delete, and add-seats workflows
- Responsive desktop and mobile layouts
- Loading, empty, error, and toast notification states

## Structure

- `src/services/api.js`: centralized API and JWT handling
- `src/context/`: authentication and toast state
- `src/components/`: layouts, route guards, modals, cards, and states
- `src/pages/`: route-level application pages
