from fastapi import FastAPI

from app.database import Base, engine, SessionLocal
from app.routers import auth, admin, bookings, events
from app.services.admin_service import create_admin


app = FastAPI(
    title="Event Ticket Booking System"
)


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        create_admin(db)
    finally:
        db.close()


app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/")
def root():
    return {"message": "Event Ticket Booking API"}