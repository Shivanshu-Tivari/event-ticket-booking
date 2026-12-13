# Event Ticket Booking System

A full-stack Event Ticket Booking System designed to manage events, user authentication, and ticket bookings.

## Project Overview

This project provides a platform where users can register, log in, browse events, and book tickets. Administrators have access to protected administrative features.

## Technology Stack

### Backend
- Python 3.11
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT Authentication
- Bcrypt
- Pytest

### Frontend
- React 19
- Vite 6
- Tailwind CSS 4
- React Router 7
- Lucide React

## Backend Setup

### 1. Clone the repository

```bash
git clone https://github.com/Shivanshu-Tivari/event-ticket-booking.git
cd event-ticket-booking/backend
```

### 2. Create and activate a virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```powershell
python -m pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` directory:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password
```

Replace the example credentials with your own secure values.

**Important:** Never commit the `.env` file or expose administrator credentials publicly.

### 5. Start the backend server

```powershell
python -m uvicorn app.main:app --reload
```

Backend URL: http://127.0.0.1:8000

Interactive API documentation: http://127.0.0.1:8000/docs

## Admin Account Initialization

The administrator account is created automatically when the backend starts.

- Admin credentials are loaded from the `.env` file.
- The administrator password is hashed using bcrypt.
- The administrator receives the `admin` role.
- An existing administrator account is not duplicated on subsequent startups.
- Public user registration does not allow users to assign themselves an administrator role.

## Authentication

The backend currently supports:

- User registration
- Duplicate email prevention
- Email and password validation
- Secure password hashing
- JWT-based login
- Protected user endpoints
- Role-based administrator authorization

### Admin Dashboard

Endpoint:

```http
GET /api/admin/dashboard
```

Requires a valid administrator JWT bearer token.

## Booking API

Authenticated users can create bookings with:

```http
POST /api/bookings
```

Available booking endpoints:

- `GET /api/bookings/me`
- `POST /api/bookings/{booking_id}/cancel`

Booking totals are stored in integer paise, and seat reservations use an atomic conditional update.

## Event API

- `POST /api/events` - admin only
- `GET /api/events` - upcoming events sorted by date
- `GET /api/events/search` - combined event filters
- `PUT/PATCH /api/events/{event_id}` - admin only
- `DELETE /api/events/{event_id}` - admin only
- `POST /api/events/{event_id}/add-seats` - admin only

## Running Tests

From the `backend` directory:

```powershell
python -m pytest -v
python -m pytest --cov=app --cov-report=term-missing
```

The complete backend suite contains 64 passing tests. Coverage is 90%.

## Frontend Setup

From the project root:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: http://127.0.0.1:5173

Create an optional environment file:

```env
VITE_API_BASE_URL=/api
```

The Vite development server proxies `/api` to `http://127.0.0.1:8000`. Production deployments should set `VITE_API_BASE_URL` to the reachable FastAPI API base and configure CORS if requests are cross-origin.

## Project Architecture

- `backend/`: FastAPI application, SQLAlchemy models, JWT authentication, services, and pytest suite
- `frontend/`: React application with centralized API service, authentication context, route guards, pages, and reusable UI components
- `frontend/src/services/api.js`: centralized backend API integration
- `frontend/src/context/AuthContext.jsx`: JWT restoration and shared user/admin state
- `frontend/src/pages/`: discovery, event details, authentication, bookings, and admin views

## Frontend Verification

```powershell
cd frontend
npm run lint
npm run build
```

## Development Status

Day 2 event management and booking functionality are complete. The React frontend provides event discovery, authentication, protected bookings, My Bookings, and the admin event manager.