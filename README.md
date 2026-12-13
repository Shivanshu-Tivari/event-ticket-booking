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

The following screenshots demonstrate the application's landing page, authentication, event discovery, booking workflow, user dashboard, administrator dashboard, and theme support.

| No. | Screenshot | File |
|---|---|---|
| 1 | Landing Page | `01-Landing_Page.png` |
| 2 | Administrator Side | `02-Administrator_side.png` |
| 3 | User Side | `03-User_side.png` |
| 4 | Registration | `04-Registration.png` |
| 5 | Login | `05-Login.png` |
| 6 | Event Discovery | `06-Discover.png` |
| 7 | Booking | `07-Booking.png` |
| 8 | My Bookings | `08-MyBooking.png` |
| 9 | Admin Dashboard | `09-Admin.png` |
| 10 | Dark Theme / Category View | `10-Category_Dark -theme.png` |

All screenshots are available in the `docs/screenshots/` directory.
## My AI Usage

### AI Tools Used
- ChatGPT
- Claude code
- GitHub Copilot
- Cline
- Zencoder (setup and attempted use)

### How AI Was Used
AI tools were used as development assistants throughout the project.

- Planned the project structure and development workflow.
- Helped understand FastAPI, JWT authentication, SQLAlchemy, React, and related technologies.
- Explored backend business rules and test-case scenarios.
- Assisted with implementation, debugging, and frontend development.
- Reviewed code, test results, and potential improvements.
- Helped improve the frontend design and user experience.

### Developer Contributions
- Defined and reviewed project requirements.
- Ran backend tests and frontend verification commands.
- Reviewed AI-generated code and implementation changes.
- Investigated errors and verified application behavior.
- Managed the Git repository and reviewed changes before pushing.
- Made development decisions based on the assignment requirements.

### AI Limitations and Corrections
AI-generated suggestions were not always correct and required human review.

For example:
- A booking cancellation review identified a concurrency issue involving booking status changes and seat restoration.
- An initial integration-testing approach encountered environment and import issues. The testing approach was adjusted to use FastAPI TestClient.
- Frontend changes were reviewed and corrected to preserve existing application functionality.

### AI Conversation History Availability
The original complete AI conversation histories could not be recovered for inclusion in this submission. The available project instructions and AI usage documentation have therefore been retained in the `prompts/` directory.

The documentation in that directory is not presented as a complete, unedited transcript of the original conversations.

### Reflection
AI tools helped accelerate development, testing, debugging, and UI improvements. However, their suggestions required review and verification. Running tests, investigating failures, understanding business rules, and validating the final application were essential parts of the development process.

This project helped strengthen my understanding of authentication, event management, database transactions, booking validation, frontend-backend integration, and test-driven development.