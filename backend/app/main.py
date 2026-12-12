from fastapi import FastAPI

from app.routers import auth, admin


app = FastAPI(
    title="Event Ticket Booking System"
)

app.include_router(auth.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "Event Ticket Booking API"}