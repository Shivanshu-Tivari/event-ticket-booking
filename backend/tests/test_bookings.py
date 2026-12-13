from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import threading

from app.models import Booking, Event, User
from app.security import create_access_token, hash_password
from app.services.booking_service import (
    BookingAlreadyCancelledError,
    NotEnoughSeatsError,
    cancel_booking,
    create_booking
)


def create_user(test_db, email="booker@example.com", role="user"):
    db = test_db()
    try:
        user = User(
            name="Booking User",
            email=email,
            password_hash=hash_password("secret123"),
            role=role
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user.id
    finally:
        db.close()


def create_event(test_db, code="BOOK-EVENT", price_paise=15000, available_seats=100):
    db = test_db()
    try:
        event = Event(
            code=code,
            name="Booking Conference",
            venue="Main Hall",
            category="Technology",
            event_date=datetime.now(timezone.utc) + timedelta(days=30),
            price_paise=price_paise,
            total_seats=available_seats,
            available_seats=available_seats
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event.id
    finally:
        db.close()


def test_successful_booking_decreases_seats_and_stores_confirmed_price(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, price_paise=15000, available_seats=100)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post(
        "/api/bookings",
        json={"event_id": event_id, "tickets": 3},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 201
    body = response.json()
    assert body["event_id"] == event_id
    assert body["tickets"] == 3
    assert body["total_price"] == 45000
    assert body["status"] == "CONFIRMED"

    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        assert event.available_seats == 97
        assert event.total_seats == 100
    finally:
        db.close()


def get_available_seats(test_db, event_id):
    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        return event.available_seats
    finally:
        db.close()


def test_booking_rejects_zero_tickets(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, available_seats=100)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": 0}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 422
    assert get_available_seats(test_db, event_id) == 100


def test_booking_rejects_negative_tickets(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, available_seats=100)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": -2}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 422
    assert get_available_seats(test_db, event_id) == 100


def test_booking_rejects_fractional_tickets(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, available_seats=100)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": 1.5}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 422
    assert get_available_seats(test_db, event_id) == 100


def test_booking_rejects_invalid_string_quantity(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, available_seats=100)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": "three"}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 422
    assert get_available_seats(test_db, event_id) == 100


def test_booking_rejects_quantity_greater_than_available_seats(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, available_seats=5)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": 6}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 409
    assert response.json()["detail"] == "Not enough seats available"
    assert get_available_seats(test_db, event_id) == 5


def test_booking_rejects_past_event(client, test_db):
    create_user(test_db)
    db = test_db()
    try:
        event = Event(code="PAST-BOOK", name="Past Event", venue="Old Hall", category="Past", event_date=datetime.now(timezone.utc) - timedelta(days=1), price_paise=10000, total_seats=20, available_seats=20)
        db.add(event)
        db.commit()
        db.refresh(event)
        event_id = event.id
    finally:
        db.close()

    token = create_access_token(data={"sub": "booker@example.com"})
    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": 2}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 409
    assert response.json()["detail"] == "Event has already started"
    assert get_available_seats(test_db, event_id) == 20


def test_booking_price_snapshot_is_preserved_after_event_price_update(client, test_db):
    create_user(test_db)
    create_user(test_db, email="booking-admin@example.com", role="admin")
    event_id = create_event(test_db, code="PRICE-SNAPSHOT", price_paise=12000, available_seats=100)

    user_token = create_access_token(data={"sub": "booker@example.com"})
    admin_token = create_access_token(data={"sub": "booking-admin@example.com"})

    first_booking = client.post(
        "/api/bookings",
        json={"event_id": event_id, "tickets": 2},
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert first_booking.status_code == 201
    first_booking_id = first_booking.json()["id"]

    price_update = client.patch(
        f"/api/events/{event_id}",
        json={"price_paise": 18000},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert price_update.status_code == 200

    db = test_db()
    try:
        old_booking = db.query(Booking).filter_by(id=first_booking_id).first()
        assert old_booking.total_price == 24000
    finally:
        db.close()

    second_booking = client.post(
        "/api/bookings",
        json={"event_id": event_id, "tickets": 2},
        headers={"Authorization": f"Bearer {user_token}"}
    )

    assert second_booking.status_code == 201
    assert second_booking.json()["total_price"] == 36000


def create_confirmed_booking(client, test_db, event_id, email="booker@example.com", tickets=2):
    token = create_access_token(data={"sub": email})
    return client.post(
        "/api/bookings",
        json={"event_id": event_id, "tickets": tickets},
        headers={"Authorization": f"Bearer {token}"}
    )


def test_owner_can_cancel_confirmed_booking(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, code="CANCEL-SUCCESS", available_seats=100)
    booking_response = create_confirmed_booking(client, test_db, event_id, tickets=3)
    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    token = create_access_token(data={"sub": "booker@example.com"})
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["status"] == "CANCELLED"

    db = test_db()
    try:
        booking = db.query(Booking).filter(Booking.id == booking_id).first()
        event = db.query(Event).filter(Event.id == event_id).first()
        assert booking.status == "CANCELLED"
        assert event.available_seats == 100
    finally:
        db.close()


def test_user_cannot_cancel_another_users_booking(client, test_db):
    create_user(test_db)
    create_user(test_db, email="other-booker@example.com")
    event_id = create_event(test_db, code="CANCEL-FORBIDDEN", available_seats=100)
    booking_response = create_confirmed_booking(client, test_db, event_id, tickets=3)
    booking_id = booking_response.json()["id"]

    other_token = create_access_token(data={"sub": "other-booker@example.com"})
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {other_token}"}
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_cancel_booking(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, code="CANCEL-UNAUTH", available_seats=100)
    booking_response = create_confirmed_booking(client, test_db, event_id)

    response = client.post(f"/api/bookings/{booking_response.json()['id']}/cancel")

    assert response.status_code == 401


def test_booking_cannot_be_cancelled_after_event_starts(client, test_db):
    create_user(test_db)
    db = test_db()
    try:
        event = Event(
            code="CANCEL-STARTED",
            name="Started Event",
            venue="Main Hall",
            category="Test",
            event_date=datetime.now(timezone.utc) - timedelta(minutes=1),
            price_paise=10000,
            total_seats=20,
            available_seats=18
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        event_id = event.id

        booking = Booking(
            user_id=1,
            event_id=event_id,
            tickets=2,
            total_price=20000,
            status="CONFIRMED"
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        booking_id = booking.id
    finally:
        db.close()

    token = create_access_token(data={"sub": "booker@example.com"})
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 409


def test_cancelling_already_cancelled_booking_returns_409(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, code="CANCEL-TWICE", available_seats=100)
    booking_response = create_confirmed_booking(client, test_db, event_id, tickets=3)
    booking_id = booking_response.json()["id"]
    token = create_access_token(data={"sub": "booker@example.com"})

    first = client.post(f"/api/bookings/{booking_id}/cancel", headers={"Authorization": f"Bearer {token}"})
    second = client.post(f"/api/bookings/{booking_id}/cancel", headers={"Authorization": f"Bearer {token}"})

    assert first.status_code == 200
    assert second.status_code == 409


def test_cancelling_missing_booking_returns_404(client, test_db):
    create_user(test_db)
    token = create_access_token(data={"sub": "booker@example.com"})

    response = client.post(
        "/api/bookings/999999/cancel",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404


def test_rejected_cancellation_preserves_status_and_seats(client, test_db):
    create_user(test_db)
    create_user(test_db, email="other-booker@example.com")
    event_id = create_event(test_db, code="CANCEL-INTEGRITY", available_seats=100)
    booking_response = create_confirmed_booking(client, test_db, event_id, tickets=3)
    booking_id = booking_response.json()["id"]

    other_token = create_access_token(data={"sub": "other-booker@example.com"})
    client.post(f"/api/bookings/{booking_id}/cancel", headers={"Authorization": f"Bearer {other_token}"})

    db = test_db()
    try:
        booking = db.query(Booking).filter(Booking.id == booking_id).first()
        event = db.query(Event).filter(Event.id == event_id).first()
        assert booking.status == "CONFIRMED"
        assert event.available_seats == 97
    finally:
        db.close()


def test_my_bookings_requires_authentication(client, test_db):
    response = client.get("/api/bookings/me")

    assert response.status_code == 401


def test_my_bookings_returns_only_current_users_bookings(client, test_db):
    create_user(test_db, email="owner@example.com")
    create_user(test_db, email="other@example.com")
    event_id = create_event(test_db, code="MY-BOOKINGS", available_seats=100)

    db = test_db()
    try:
        owner = db.query(User).filter(User.email == "owner@example.com").first()
        other = db.query(User).filter(User.email == "other@example.com").first()

        owner_booking = Booking(
            user_id=owner.id,
            event_id=event_id,
            tickets=2,
            total_price=30000,
            status="CONFIRMED"
        )
        other_booking = Booking(
            user_id=other.id,
            event_id=event_id,
            tickets=4,
            total_price=60000,
            status="CONFIRMED"
        )
        db.add_all([owner_booking, other_booking])
        db.commit()
        db.refresh(owner_booking)
        owner_booking_id = owner_booking.id
    finally:
        db.close()

    token = create_access_token(data={"sub": "owner@example.com"})
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == owner_booking_id
    assert response.json()[0]["event_id"] == event_id


def test_my_bookings_returns_empty_list_for_user_without_bookings(client, test_db):
    create_user(test_db, email="empty-bookings@example.com")
    token = create_access_token(data={"sub": "empty-bookings@example.com"})

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json() == []


def test_my_bookings_include_relevant_details(client, test_db):
    create_user(test_db, email="details@example.com")
    event_id = create_event(test_db, code="MY-DETAILS", available_seats=100)

    db = test_db()
    try:
        user = db.query(User).filter(User.email == "details@example.com").first()
        booking = Booking(
            user_id=user.id,
            event_id=event_id,
            tickets=3,
            total_price=45000,
            status="CONFIRMED"
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        booking_id = booking.id
    finally:
        db.close()

    token = create_access_token(data={"sub": "details@example.com"})
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    body = response.json()[0]
    assert body["id"] == booking_id
    assert body["event_id"] == event_id
    assert body["tickets"] == 3
    assert body["total_price"] == 45000
    assert body["status"] == "CONFIRMED"
    assert "created_at" in body


def test_concurrent_cancellation_restores_seats_exactly_once(test_db):
    user_id = create_user(test_db)
    event_id = create_event(test_db, code="CONCURRENT-CANCEL", available_seats=97)

    db = test_db()
    try:
        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=3,
            total_price=45000,
            status="CONFIRMED"
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        booking_id = booking.id
    finally:
        db.close()

    barrier = threading.Barrier(2)

    def cancel_booking_request():
        db = test_db()
        try:
            barrier.wait(timeout=5)
            return cancel_booking(db, booking_id, user_id)
        except BookingAlreadyCancelledError:
            return "conflict"
        finally:
            db.close()

    with ThreadPoolExecutor(max_workers=2) as executor:
        futures = [executor.submit(cancel_booking_request), executor.submit(cancel_booking_request)]
        results = [future.result(timeout=10) for future in futures]

    successes = [result for result in results if result != "conflict"]
    conflicts = [result for result in results if result == "conflict"]

    assert len(successes) == 1
    assert len(conflicts) == 1

    db = test_db()
    try:
        booking = db.query(Booking).filter(Booking.id == booking_id).first()
        event = db.query(Event).filter(Event.id == event_id).first()
        assert booking.status == "CANCELLED"
        assert event.available_seats == 100
    finally:
        db.close()


def test_cancellation_with_deleted_event_returns_404_without_changes(client, test_db):
    create_user(test_db)
    event_id = create_event(test_db, code="DELETED-CANCEL-EVENT", available_seats=97)

    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        user = db.query(User).filter(User.email == "booker@example.com").first()
        booking = Booking(
            user_id=user.id,
            event_id=event_id,
            tickets=3,
            total_price=45000,
            status="CONFIRMED"
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        booking_id = booking.id
        db.delete(event)
        db.commit()
    finally:
        db.close()

    token = create_access_token(data={"sub": "booker@example.com"})
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"

    db = test_db()
    try:
        booking = db.query(Booking).filter(Booking.id == booking_id).first()
        assert booking.status == "CONFIRMED"
    finally:
        db.close()


def test_competing_bookings_cannot_oversell_remaining_seats(test_db):
    user_id = create_user(test_db)
    event_id = create_event(test_db, code="CONCURRENT-SEATS", available_seats=5)
    barrier = threading.Barrier(2)

    def reserve_seats():
        db = test_db()
        try:
            barrier.wait(timeout=5)
            return create_booking(db, user_id, event_id, 3)
        except NotEnoughSeatsError:
            return "conflict"
        finally:
            db.close()

    with ThreadPoolExecutor(max_workers=2) as executor:
        futures = [executor.submit(reserve_seats), executor.submit(reserve_seats)]
        results = [future.result(timeout=10) for future in futures]

    successes = [result for result in results if result != "conflict"]
    conflicts = [result for result in results if result == "conflict"]

    assert len(successes) == 1
    assert len(conflicts) == 1

    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        bookings = db.query(Booking).filter(Booking.event_id == event_id).all()
        assert event.available_seats == 2
        assert len(bookings) == 1
    finally:
        db.close()


def test_booking_rejects_event_that_has_already_started(client, test_db):
    create_user(test_db)
    db = test_db()
    try:
        event = Event(code="STARTED-BOOK", name="Started Event", venue="Current Hall", category="Current", event_date=datetime.now(timezone.utc), price_paise=10000, total_seats=20, available_seats=20)
        db.add(event)
        db.commit()
        db.refresh(event)
        event_id = event.id
    finally:
        db.close()

    token = create_access_token(data={"sub": "booker@example.com"})
    response = client.post("/api/bookings", json={"event_id": event_id, "tickets": 2}, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 409
    assert response.json()["detail"] == "Event has already started"
    assert get_available_seats(test_db, event_id) == 20
