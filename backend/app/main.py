
from fastapi import FastAPI

from app.routers import auth


app = FastAPI(
    title="Event Ticket Booking System"
)

app.include_router(auth.router)


@app.get("/")
def root():
    return {"message": "Event Ticket Booking API"}
