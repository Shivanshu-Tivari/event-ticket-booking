from datetime import datetime, timedelta, timezone

from app.models import Booking, Event, User
from app.security import create_access_token


def test_day4_user_booking_cancel_and_security_workflow(client, test_db):
    registration = client.post(
        "/api/auth/register",
        json={"name": "Day 4 Test", "email": "day4-integration@example.com", "password": "secret123"}
    )
    assert registration.status_code in (201, 409)

    duplicate = client.post(
        "/api/auth/register",
        json={"name": "Day 4 Test", "email": "day4-integration@example.com", "password": "secret123"}
    )
    assert duplicate.status_code == 409

    login = client.post(
        "/api/auth/login",
        data={"username": "day4-integration@example.com", "password": "secret123"}
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200

    assert client.get("/api/auth/me", headers={"Authorization": "Bearer invalid.token.value"}).status_code == 401
    assert client.get("/api/bookings/me").status_code == 401
    assert client.get("/api/admin/dashboard", headers=headers).status_code == 403

    db = test_db()
    try:
        event = Event(
            code="DAY4-INTEGRATION",
            name="Day 4 Integration Event",
            venue="Test Hall",
            category="Testing",
            event_date=datetime.now(timezone.utc) + timedelta(days=7),
            price_paise=12345,
            total_seats=5,
            available_seats=5
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        event_id = event.id
    finally:
        db.close()

    browse = client.get("/api/events")
    assert browse.status_code == 200

    search = client.get("/api/events/search", params={"name": "Day 4 Integration"})
    assert search.status_code == 200

    assert client.post("/api/bookings", json={"event_id": event_id, "tickets": 0}, headers=headers).status_code == 422
    assert client.post("/api/bookings", json={"event_id": event_id, "tickets": 1.5}, headers=headers).status_code == 422

    booking = client.post(
        "/api/bookings",
        json={"event_id": event_id, "tickets": 2},
        headers=headers
    )
    assert booking.status_code == 201
    booking_body = booking.json()
    assert booking_body["total_price"] == 24690
    assert booking_body["status"] == "CONFIRMED"

    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        assert event.available_seats == 3
    finally:
        db.close()

    my_bookings = client.get("/api/bookings/me", headers=headers)
    assert my_bookings.status_code == 200
    assert any(item["id"] == booking_body["id"] for item in my_bookings.json())

    cancelled = client.post(
        f"/api/bookings/{booking_body['id']}/cancel",
        headers=headers
    )
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "CANCELLED"

    db = test_db()
    try:
        event = db.query(Event).filter(Event.id == event_id).first()
        assert event.available_seats == 5
        repeated = client.post(
            f"/api/bookings/{booking_body['id']}/cancel",
            headers=headers
        )
        assert repeated.status_code == 409
    finally:
        db.close()


def test_day4_my_bookings_does_not_expose_another_users_booking(client, test_db):
    db = test_db()
    try:
        owner = db.query(User).filter(User.email == "day4-integration@example.com").first()
        if owner is None:
            owner = User(name="Owner", email="day4-integration@example.com", password_hash="unused", role="user")
            db.add(owner)
            db.commit()
            db.refresh(owner)

        other = User(name="Other", email="day4-other@example.com", password_hash="unused", role="user")
        db.add(other)
        db.commit()
        db.refresh(other)

        event = Event(
            code="DAY4-OTHER",
            name="Other Booking Event",
            venue="Test Hall",
            category="Testing",
            event_date=datetime.now(timezone.utc) + timedelta(days=7),
            price_paise=10000,
            total_seats=10,
            available_seats=10
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        hidden = Booking(user_id=other.id, event_id=event.id, tickets=1, total_price=10000, status="CONFIRMED")
        db.add(hidden)
        db.commit()
    finally:
        db.close()

    token = create_access_token(data={"sub": "day4-integration@example.com"})
    response = client.get("/api/bookings/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json() == []
