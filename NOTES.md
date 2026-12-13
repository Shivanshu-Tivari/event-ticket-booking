\# Event Ticket Booking System — Development Notes



\## Day 1: Backend Foundation, Authentication \& Admin Setup



\*\*Status: Completed\*\*



\### 1. Project Setup

\- Created the GitHub repository and initialized the project structure.

\- Set up the FastAPI backend.

\- Configured SQLAlchemy and SQLite database connectivity.

\- Configured pytest and the test database.

\- Added project dependencies to `requirements.txt`.



\### 2. User Authentication

\- Implemented user registration.

\- Added email validation and password length validation.

\- Prevented duplicate email registration (HTTP 409).

\- Implemented password hashing using bcrypt.

\- Implemented login using JWT access tokens.

\- Added protected user endpoint: `GET /api/auth/me`.

\- Added consistent authentication error handling (HTTP 401).



\### 3. Role-Based Authorization

\- Added user roles (`user` and `admin`).

\- Implemented admin authorization using dependencies.

\- Created the admin dashboard endpoint: `GET /api/admin/dashboard`.

\- Verified that normal users cannot access admin-only routes (HTTP 403).



\### 4. Admin Account Initialization

\- Configured admin credentials through environment variables in `backend/.env`.

\- Implemented automatic admin account creation during application startup.

\- Ensured an existing admin account is not duplicated.

\- Verified that the admin password is stored as a hash.

\- Successfully tested admin login and dashboard access.



\### 5. Testing

\- Followed a Test-Driven Development (TDD) approach.

\- Added authentication and authorization tests.

\- Latest Day 1 test result: \*\*10 tests passed\*\*.

\- Verified registration, validation, password hashing, login, JWT authentication, and admin authorization.



\### 6. Documentation and GitHub

\- Updated the project README.

\- Committed the completed Day 1 implementation.

\- Successfully pushed all local commits to the GitHub `main` branch.



\*\*Latest Day 1 commit:\*\* `f97f59b` — `feat: initialize admin account from environment`



\*\*GitHub Repository:\*\* https://github.com/Shivanshu-Tivari/event-ticket-booking



\### Pending / Future Work

- Build the React frontend.

- Add frontend integration for event browsing and booking workflows.

- Add deployment configuration and production environment hardening.



\---



\*\*Day 1 completed successfully.\*\*



\#\# Day 2: Event Management and Booking System



\*\*Status: Completed\*\*



### Event Management



- Implemented admin event creation and role authorization.

- Added future-date, non-negative price, and non-negative seat validation.

- Added duplicate event-code protection for create and update.

- Added upcoming event listing sorted by start date.

- Added name, venue, category, date-range, and paise price-range search.

- Added admin-only update, delete, and add-seats endpoints.



### Booking Management



- Implemented `POST /api/bookings` with confirmed status and integer paise totals.

- Added strict ticket quantity, available-seat, past-event, and started-event validation.

- Preserved booking prices independently of later event-price updates.

- Implemented `POST /api/bookings/{booking_id}/cancel` with ownership and event-start checks.

- Implemented `GET /api/bookings/me` with creation timestamps and user isolation.

- Implemented an atomic conditional SQL seat update before creating booking records.



### API Endpoints



- `POST /api/events`

- `GET /api/events`

- `GET /api/events/search`

- `PUT/PATCH /api/events/{event_id}`

- `DELETE /api/events/{event_id}`

- `POST /api/events/{event_id}/add-seats`

- `POST /api/bookings`

- `POST /api/bookings/{booking_id}/cancel`

- `GET /api/bookings/me`



### Testing and Coverage



- Used pytest and FastAPI TestClient for TDD feature slices.

- Added cancellation, user-booking isolation, and SQLite competing-reservation coverage.

- Full backend result: **64 tests passed**.

- Coverage result: **90%** across 479 statements.

- Remaining coverage gaps are concentrated in database startup, startup/admin initialization, authentication helpers, and defensive schema/route branches.



### SQLite Concurrency Limitations



SQLite concurrency was tested with two threads reserving from the same temporary file database. The test proves the conditional UPDATE prevents overselling in this setup. It does not simulate a production database's MVCC behavior or network-level lock timing.



## Day 3: React Frontend



**Status: Completed**



- Added a React 19 + Vite 6 frontend with Tailwind CSS 4 and React Router 7.

- Added centralized JWT API integration and Vite proxy configuration.

- Added login, registration, session restoration, logout, protected routes, and admin routes.

- Added event discovery, search/filter controls, event details, ticket selection, and booking confirmation.

- Added My Bookings, booking status display, booking date display, and cancellation confirmation.

- Added an admin event manager for create, edit, delete, and add-seats workflows.

- Added responsive desktop/mobile layouts and loading, empty, error, and toast states.

- Frontend verification: production build passed and ESLint passed with zero warnings.

- Browser verification covered public discovery, mobile registration layout, invalid login feedback, protected-route redirect, live registration/login, empty My Bookings, and logout.

