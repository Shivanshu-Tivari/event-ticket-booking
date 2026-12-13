from datetime import datetime, timezone

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models import Booking, Event


class BookingEventNotFoundError(Exception):
    pass


class NotEnoughSeatsError(Exception):
    pass


class EventAlreadyStartedError(Exception):
    pass


class BookingNotFoundError(Exception):
    pass


class BookingOwnerMismatchError(Exception):
    pass


class BookingAlreadyCancelledError(Exception):
    pass


def create_booking(db: Session, user_id: int, event_id: int, tickets: int) -> Booking:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise BookingEventNotFoundError

    event_date = event.event_date
    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)
    if event_date.astimezone(timezone.utc) <= datetime.now(timezone.utc):
        raise EventAlreadyStartedError

    result = db.execute(
        update(Event)
        .where(
            Event.id == event_id,
            Event.available_seats >= tickets
        )
        .values(available_seats=Event.available_seats - tickets)
    )

    if result.rowcount == 0:
        db.rollback()
        raise NotEnoughSeatsError

    booking = Booking(
        user_id=user_id,
        event_id=event_id,
        tickets=tickets,
        total_price=event.price_paise * tickets,
        status="CONFIRMED"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking


def list_user_bookings(db: Session, user_id: int) -> list[Booking]:
    return db.query(Booking).filter(
        Booking.user_id == user_id
    ).order_by(Booking.created_at.desc()).all()


def cancel_booking(db: Session, booking_id: int, user_id: int) -> Booking:
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise BookingNotFoundError

    if booking.user_id != user_id:
        raise BookingOwnerMismatchError

    if booking.status == "CANCELLED":
        raise BookingAlreadyCancelledError

    event = db.query(Event).filter(Event.id == booking.event_id).first()
    if not event:
        raise BookingEventNotFoundError

    event_date = event.event_date
    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)
    if event_date.astimezone(timezone.utc) <= datetime.now(timezone.utc):
        raise EventAlreadyStartedError

    booking_update = db.execute(
        update(Booking)
        .where(
            Booking.id == booking_id,
            Booking.user_id == user_id,
            Booking.status == "CONFIRMED"
        )
        .values(status="CANCELLED")
    )

    if booking_update.rowcount == 0:
        db.rollback()
        raise BookingAlreadyCancelledError

    event_update = db.execute(
        update(Event)
        .where(Event.id == booking.event_id)
        .values(available_seats=Event.available_seats + booking.tickets)
    )

    if event_update.rowcount == 0:
        db.rollback()
        raise BookingEventNotFoundError

    db.commit()
    db.refresh(booking)

    return booking
