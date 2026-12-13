from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas import BookingCreate, BookingResponse
from app.services.booking_service import (
    BookingAlreadyCancelledError,
    BookingEventNotFoundError,
    BookingNotFoundError,
    BookingOwnerMismatchError,
    EventAlreadyStartedError,
    NotEnoughSeatsError,
    cancel_booking,
    create_booking,
    list_user_bookings
)


router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("/me", response_model=list[BookingResponse])
def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return list_user_bookings(db, current_user.id)


@router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking_endpoint(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return create_booking(
            db,
            current_user.id,
            booking_data.event_id,
            booking_data.tickets
        )
    except BookingEventNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    except NotEnoughSeatsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Not enough seats available"
        )
    except EventAlreadyStartedError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Event has already started"
        )


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking_endpoint(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return cancel_booking(db, booking_id, current_user.id)
    except BookingNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    except BookingOwnerMismatchError:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot cancel another user's booking")
    except BookingAlreadyCancelledError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Booking already cancelled")
    except BookingEventNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    except EventAlreadyStartedError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Event has already started")
