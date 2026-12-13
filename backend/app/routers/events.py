from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_admin
from app.models import User
from app.schemas import AddSeats, EventCreate, EventResponse, EventUpdate
from app.services.event_service import (
    EventCodeAlreadyExistsError,
    EventNotFoundError,
    add_seats,
    create_event,
    delete_event,
    list_upcoming_events,
    search_events,
    update_event
)


router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("/search", response_model=list[EventResponse])
def search_events_endpoint(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    min_price_paise: int | None = Query(default=None, ge=0),
    max_price_paise: int | None = Query(default=None, ge=0),
    db: Session = Depends(get_db)
):
    effective_date_from = date_from or start_date
    effective_date_to = date_to or end_date
    effective_min_price = min_price if min_price is not None else min_price_paise
    effective_max_price = max_price if max_price is not None else max_price_paise

    events = search_events(
        db,
        name=name,
        venue=venue,
        category=category,
        date_from=effective_date_from,
        date_to=effective_date_to,
        min_price=effective_min_price,
        max_price=effective_max_price
    )
    return [event_response(event) for event in events]


@router.get("", response_model=list[EventResponse])
def list_events_endpoint(db: Session = Depends(get_db)):
    events = list_upcoming_events(db)
    return [event_response(event) for event in events]


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event_endpoint(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        event = create_event(db, event_data)
    except EventCodeAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Event code already exists"
        )

    return {
        "id": event.id,
        "code": event.code,
        "name": event.name,
        "venue": event.venue,
        "category": event.category,
        "date": event.event_date,
        "price_paise": event.price_paise,
        "total_seats": event.total_seats,
        "available_seats": event.available_seats
    }


def event_response(event):
    return {
        "id": event.id,
        "code": event.code,
        "name": event.name,
        "venue": event.venue,
        "category": event.category,
        "date": event.event_date,
        "price_paise": event.price_paise,
        "total_seats": event.total_seats,
        "available_seats": event.available_seats
    }


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats_endpoint(
    event_id: int,
    seat_data: AddSeats,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        event = add_seats(db, event_id, seat_data.seats)
    except EventNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event_response(event)


@router.patch("/{event_id}", response_model=EventResponse)
@router.put("/{event_id}", response_model=EventResponse)
def update_event_endpoint(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        event = update_event(db, event_id, event_data)
    except EventCodeAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Event code already exists"
        )
    except EventNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event_response(event)


@router.delete("/{event_id}")
def delete_event_endpoint(
    event_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        delete_event(db, event_id)
    except EventNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return {"message": "Event deleted"}
