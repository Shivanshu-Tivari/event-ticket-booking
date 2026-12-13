# Event Ticket Booking System

A full-stack web application for discovering events, booking tickets, and managing event inventory. Administrators can create, update, and delete events, while registered users can book and cancel tickets.

## Technology Stack

### Backend
- Python 3.11
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT Authentication
- Bcrypt
- Pytest and pytest-cov

### Frontend
- React 19
- Vite 6
- Tailwind CSS 4
- React Router 7
- Lucide React

## Features

### User Features
- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search and filter events.
- View event details.
- Book available tickets.
- View personal booking history.
- Cancel eligible bookings.

### Administrator Features
- Protected administrator dashboard.
- Create, update, and delete events.
- Add seats to existing events.
- Manage event information and availability.

### Business Rules
- Duplicate email registration is prevented.
- Passwords are securely hashed using bcrypt.
- Normal users cannot access administrator operations.
- Event codes must be unique.
- Invalid ticket quantities are rejected.
- Bookings cannot exceed available seats.
- Bookings for past or already-started events are rejected.
- Booking prices are preserved even if event prices change later.
- Cancellation restores available seats.
- Users cannot cancel another user's booking.
- Atomic conditional database updates help prevent overselling.
- Monetary amounts are stored as integer paise.

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── docs/
│   └── screenshots/
├── prompts/
├── README.md
└── NOTES.md
```

## Setup Instructions

### Prerequisites
- Python 3.11
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Shivanshu-Tivari/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Backend setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password
```

Use your own secure administrator credentials. Never commit this file.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Frontend setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://127.0.0.1:5173

The Vite development server proxies API requests to the backend.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/events` | List upcoming events |
| GET | `/api/events/search` | Search and filter events |
| POST | `/api/events` | Create event (admin) |
| PUT/PATCH | `/api/events/{event_id}` | Update event (admin) |
| DELETE | `/api/events/{event_id}` | Delete event (admin) |
| POST | `/api/events/{event_id}/add-seats` | Add seats (admin) |
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/me` | View personal bookings |
| POST | `/api/bookings/{booking_id}/cancel` | Cancel booking |

Protected endpoints require JWT authentication. Administrator endpoints additionally require the administrator role.

## Running Tests

From the backend directory:

```powershell
python -m pytest -v
```

For coverage:

```powershell
python -m pytest --cov=app --cov-report=term-missing
```

### Latest recorded test results

- Backend: 66 tests passed.
- Three existing deprecation warnings were reported.
- Frontend ESLint: passed.
- Frontend production build: passed.

These are the results recorded during the Day 4 verification session.

## Architecture and Design Decisions

- **Routers → Services → Models:** Separates HTTP handling, business logic, and database representation.
- **JWT authentication:** Protects authenticated routes.
- **Role-based authorization:** Restricts administrator operations.
- **Atomic seat reservation:** Uses a conditional SQL update to reduce overselling risk.
- **Price snapshot:** Stores the booking total at booking time.
- **Integer paise:** Avoids floating-point precision problems in monetary calculations.

## Test-Driven Development

The project was developed using a test-first approach for backend features:

1. Define expected behavior.
2. Write tests for the requirement.
3. Run tests to identify failures.
4. Implement the required functionality.
5. Run tests again to verify the behavior.
6. Refine and verify the implementation.

The Git history records the development and testing progression.

## Screenshots

Application screenshots are available in `docs/screenshots/`.

| Screenshot | File |
|---|---|
| Login | `01-login.png` |
| Login view | `02-login.png` |
| Event discovery | `03-events.png` |
| Booking page | `04-booking.png` |
| My Bookings | `05-My_Booking.png` |
| Admin Dashboard | `06-Admin_Side.png` |
## My AI Usage

### Tools Used
- ChatGPT
- GitHub Copilot

### How I Used AI
- Planned the project structure and development workflow.
- Understood FastAPI, JWT authentication, SQLAlchemy, and React concepts.
- Explored test cases and business-rule validation.
- Used AI-assisted coding and debugging during backend and frontend development.
- Reviewed test results and investigated implementation issues.

### What I Did Myself
- Defined the project requirements and reviewed the proposed implementation.
- Ran project commands and verified test outputs.
- Reviewed code changes and implementation decisions.
- Managed Git commits and pushed the project to GitHub after reviewing the changes.
- Used explanations and test results to understand the application's behavior.

### Where AI Was Wrong or Needed Correction
During booking cancellation development, a review identified a concurrency issue involving booking status changes and seat restoration. The implementation was corrected to use a conditional status update so seats are restored only when the cancellation succeeds.

During integration testing, an initial live-test approach also encountered environment and import issues. The testing approach was changed to use the existing FastAPI TestClient instead of adding an unnecessary dependency.

### Reflection
AI tools helped accelerate development, testing, and debugging. However, their output required review and verification. Running tests, examining failures, and understanding the business rules were important parts of building the application. I learned how authentication, event management, database transactions, booking validation, and frontend-backend integration work together.

The original AI-assisted conversations and relevant prompts should be preserved in the `prompts/` directory.

## Future Improvements
- Payment gateway integration.
- Email booking confirmations.
- Refresh-token support.
- Pagination for events and bookings.
- Deployment to a cloud platform.
- Additional frontend automated tests.

## Repository

GitHub: https://github.com/Shivanshu-Tivari/event-ticket-booking
