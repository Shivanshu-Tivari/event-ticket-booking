from datetime import datetime, timezone

from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas import EventCreate, EventUpdate


class EventCodeAlreadyExistsError(Exception):
    pass


def create_event(db: Session, event_data: EventCreate) -> Event:
    existing_event = db.query(Event).filter(Event.code == event_data.code).first()
    if existing_event:
        raise EventCodeAlreadyExistsError

    event = Event(
        code=event_data.code,
        name=event_data.name,
        venue=event_data.venue,
        category=event_data.category,
        event_date=event_data.date,
        price_paise=event_data.price_paise,
        total_seats=event_data.total_seats,
        available_seats=event_data.total_seats
    )

    db.add(event)
    db.commit()
    db.refresh(event)

    return event


def list_upcoming_events(db: Session) -> list[Event]:
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    return db.query(Event).filter(
        Event.event_date >= now
    ).order_by(Event.event_date.asc()).all()


def search_events(
    db: Session,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: int | None = None,
    max_price: int | None = None
) -> list[Event]:
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    filters = [Event.event_date >= now]

    if name:
        filters.append(Event.name.ilike(f"%{name}%"))
    if venue:
        filters.append(Event.venue.ilike(f"%{venue}%"))
    if category:
        filters.append(Event.category.ilike(f"%{category}%"))
    if date_from:
        filters.append(Event.event_date >= date_from.replace(tzinfo=None))
    if date_to:
        filters.append(Event.event_date <= date_to.replace(tzinfo=None))
    if min_price is not None:
        filters.append(Event.price_paise >= min_price)
    if max_price is not None:
        filters.append(Event.price_paise <= max_price)

    return db.query(Event).filter(and_(*filters)).order_by(Event.event_date.asc()).all()


class EventNotFoundError(Exception):
    pass


def update_event(db: Session, event_id: int, event_data: EventUpdate) -> Event:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise EventNotFoundError

    if event_data.code is not None and event_data.code != event.code:
        existing_event = db.query(Event).filter(
            Event.code == event_data.code,
            Event.id != event_id
        ).first()
        if existing_event:
            raise EventCodeAlreadyExistsError

    field_mapping = {
        "code": "code",
        "name": "name",
        "venue": "venue",
        "category": "category",
        "date": "event_date",
        "price_paise": "price_paise",
        "total_seats": "total_seats"
    }

    for input_field, model_field in field_mapping.items():
        value = getattr(event_data, input_field)
        if value is not None:
            setattr(event, model_field, value)

    db.commit()
    db.refresh(event)

    return event


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise EventNotFoundError

    event.total_seats += seats
    event.available_seats += seats
    db.commit()
    db.refresh(event)

    return event


def delete_event(db: Session, event_id: int) -> None:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise EventNotFoundError

    db.delete(event)
    db.commit()
