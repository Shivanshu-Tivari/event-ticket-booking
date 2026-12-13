from datetime import datetime, timedelta, timezone

from app.models import Event, User
from app.security import create_access_token, hash_password


def login_token(client, test_db, email, password="secret123", role="user"):
    db = test_db()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user is None:
            user = User(
                name="Test User",
                email=email,
                password_hash=hash_password(password),
                role=role
            )
            db.add(user)
            db.commit()
    finally:
        db.close()

    return create_access_token(data={"sub": email})


def seed_event(test_db, code, name="Event", venue="Venue", category="Category", event_date=None, price_paise=10000, seats=50):
    db = test_db()
    try:
        event = Event(
            code=code,
            name=name,
            venue=venue,
            category=category,
            event_date=event_date or datetime.now(timezone.utc) + timedelta(days=30),
            price_paise=price_paise,
            total_seats=seats,
            available_seats=seats
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event.id
    finally:
        db.close()


def event_payload():
    future_date = datetime.now(timezone.utc) + timedelta(days=30)
    return {
        "code": "EVT-001",
        "name": "FastAPI Conference",
        "venue": "Main Hall",
        "category": "Technology",
        "date": future_date.isoformat(),
        "price_paise": 15000,
        "total_seats": 100
    }


def test_admin_can_create_event(client, test_db):
    token = login_token(
        client,
        test_db,
        "admin@example.com",
        role="admin"
    )

    response = client.post(
        "/api/events",
        json=event_payload(),
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 201
    body = response.json()
    assert body["code"] == "EVT-001"
    assert body["available_seats"] == 100


def test_normal_user_cannot_create_event(client, test_db):
    token = login_token(client, test_db, "user@example.com")

    response = client.post(
        "/api/events",
        json=event_payload(),
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Admin access required"


def test_price_cannot_be_negative(client, test_db):
    token = login_token(client, test_db, "admin-price@example.com", role="admin")
    payload = event_payload()
    payload["price_paise"] = -1

    response = client.post(
        "/api/events",
        json=payload,
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422


def test_available_seats_cannot_be_negative(client, test_db):
    token = login_token(client, test_db, "admin-seats@example.com", role="admin")
    payload = event_payload()
    payload["total_seats"] = -1

    response = client.post(
        "/api/events",
        json=payload,
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422


def test_event_date_must_be_in_the_future(client, test_db):
    token = login_token(client, test_db, "admin-date@example.com", role="admin")
    payload = event_payload()
    payload["date"] = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()

    response = client.post(
        "/api/events",
        json=payload,
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422


def test_duplicate_event_code_returns_409_during_creation(client, test_db):
    token = login_token(client, test_db, "admin-create-duplicate@example.com", role="admin")
    payload = event_payload()

    first_response = client.post(
        "/api/events",
        json=payload,
        headers={"Authorization": f"Bearer {token}"}
    )
    assert first_response.status_code == 201

    duplicate_response = client.post(
        "/api/events",
        json=payload,
        headers={"Authorization": f"Bearer {token}"}
    )

    assert duplicate_response.status_code == 409
    assert duplicate_response.json()["detail"] == "Event code already exists"


def test_duplicate_event_code_returns_409_during_update(client, test_db):
    token = login_token(client, test_db, "admin-update-duplicate@example.com", role="admin")
    headers = {"Authorization": f"Bearer {token}"}

    first_payload = event_payload()
    first_payload["code"] = "EVT-FIRST"
    first_response = client.post("/api/events", json=first_payload, headers=headers)
    assert first_response.status_code == 201

    second_payload = event_payload()
    second_payload["code"] = "EVT-SECOND"
    second_response = client.post("/api/events", json=second_payload, headers=headers)
    assert second_response.status_code == 201

    update_response = client.patch(
        f"/api/events/{second_response.json()['id']}",
        json={"code": "EVT-FIRST"},
        headers=headers
    )

    assert update_response.status_code == 409
    assert update_response.json()["detail"] == "Event code already exists"


def test_name_filter_returns_matching_events(client, test_db):
    seed_event(test_db, "NAME-1", name="Python Summit")
    seed_event(test_db, "NAME-2", name="Java Workshop")

    response = client.get("/api/events/search", params={"name": "Python"})

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["NAME-1"]


def test_venue_filter_returns_matching_events(client, test_db):
    seed_event(test_db, "VENUE-1", venue="Grand Hall")
    seed_event(test_db, "VENUE-2", venue="Tech Center")

    response = client.get("/api/events/search", params={"venue": "Grand"})

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["VENUE-1"]


def test_category_filter_returns_matching_events(client, test_db):
    seed_event(test_db, "CAT-1", category="Technology")
    seed_event(test_db, "CAT-2", category="Music")

    response = client.get("/api/events/search", params={"category": "Tech"})

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["CAT-1"]


def test_date_range_filter_returns_events_inside_range(client, test_db):
    seed_event(test_db, "DATE-1", event_date=datetime.now(timezone.utc) + timedelta(days=10))
    seed_event(test_db, "DATE-2", event_date=datetime.now(timezone.utc) + timedelta(days=30))

    date_from = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()
    date_to = (datetime.now(timezone.utc) + timedelta(days=15)).isoformat()
    response = client.get(
        "/api/events/search",
        params={"date_from": date_from, "date_to": date_to}
    )

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["DATE-1"]


def test_minimum_price_filter_returns_matching_events(client, test_db):
    seed_event(test_db, "PRICE-MIN-1", price_paise=5000)
    seed_event(test_db, "PRICE-MIN-2", price_paise=15000)

    response = client.get("/api/events/search", params={"min_price": 10000})

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["PRICE-MIN-2"]


def test_maximum_price_filter_returns_matching_events(client, test_db):
    seed_event(test_db, "PRICE-MAX-1", price_paise=5000)
    seed_event(test_db, "PRICE-MAX-2", price_paise=15000)

    response = client.get("/api/events/search", params={"max_price": 10000})

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["PRICE-MAX-1"]


def test_combined_filters(client, test_db):
    seed_event(
        test_db,
        "COMB-1",
        name="Python Conference",
        venue="Grand Hall",
        category="Technology",
        event_date=datetime.now(timezone.utc) + timedelta(days=12),
        price_paise=12000
    )
    seed_event(
        test_db,
        "COMB-2",
        name="Python Conference",
        venue="Grand Hall",
        category="Technology",
        event_date=datetime.now(timezone.utc) + timedelta(days=40),
        price_paise=20000
    )
    seed_event(
        test_db,
        "COMB-3",
        name="Python Conference",
        venue="Small Room",
        category="Technology",
        event_date=datetime.now(timezone.utc) + timedelta(days=12),
        price_paise=12000
    )

    response = client.get(
        "/api/events/search",
        params={
            "name": "Python",
            "venue": "Grand",
            "category": "Tech",
            "date_from": (datetime.now(timezone.utc) + timedelta(days=5)).isoformat(),
            "date_to": (datetime.now(timezone.utc) + timedelta(days=20)).isoformat(),
            "min_price": 10000,
            "max_price": 15000
        }
    )

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["COMB-1"]


def test_past_events_are_excluded(client, test_db):
    seed_event(test_db, "PAST", event_date=datetime.now(timezone.utc) - timedelta(days=1))
    seed_event(test_db, "FUTURE", event_date=datetime.now(timezone.utc) + timedelta(days=1))

    response = client.get("/api/events")

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["FUTURE"]


def test_events_are_sorted_by_date(client, test_db):
    seed_event(test_db, "SORT-LATE", event_date=datetime.now(timezone.utc) + timedelta(days=40))
    seed_event(test_db, "SORT-EARLY", event_date=datetime.now(timezone.utc) + timedelta(days=5))

    response = client.get("/api/events")

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["SORT-EARLY", "SORT-LATE"]


def test_admin_can_update_event(client, test_db):
    token = login_token(client, test_db, "admin-update@example.com", role="admin")
    event_id = seed_event(test_db, "UPDATE-OK", name="Original Name")

    response = client.patch(
        f"/api/events/{event_id}",
        json={"name": "Updated Name", "price_paise": 25000},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Name"
    assert response.json()["price_paise"] == 25000


def test_normal_user_cannot_update_event(client, test_db):
    token = login_token(client, test_db, "user-update@example.com")
    event_id = seed_event(test_db, "UPDATE-FORBIDDEN")

    response = client.patch(
        f"/api/events/{event_id}",
        json={"name": "Forbidden Update"},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_update_event(client, test_db):
    event_id = seed_event(test_db, "UPDATE-UNAUTH")

    response = client.patch(
        f"/api/events/{event_id}",
        json={"name": "Unauthenticated Update"}
    )

    assert response.status_code == 401


def test_update_missing_event_returns_404(client, test_db):
    token = login_token(client, test_db, "admin-update-missing@example.com", role="admin")

    response = client.patch(
        "/api/events/999999",
        json={"name": "Missing Event"},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_admin_can_delete_event(client, test_db):
    token = login_token(client, test_db, "admin-delete@example.com", role="admin")
    event_id = seed_event(test_db, "DELETE-OK")

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Event deleted"


def test_normal_user_cannot_delete_event(client, test_db):
    token = login_token(client, test_db, "user-delete@example.com")
    event_id = seed_event(test_db, "DELETE-FORBIDDEN")

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_delete_event(client, test_db):
    event_id = seed_event(test_db, "DELETE-UNAUTH")

    response = client.delete(f"/api/events/{event_id}")

    assert response.status_code == 401


def test_delete_missing_event_returns_404(client, test_db):
    token = login_token(client, test_db, "admin-delete-missing@example.com", role="admin")

    response = client.delete(
        "/api/events/999999",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_admin_can_add_seats(client, test_db):
    token = login_token(client, test_db, "admin-add-seats@example.com", role="admin")
    event_id = seed_event(test_db, "ADD-SEATS-OK", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 25},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["available_seats"] == 75
    assert response.json()["total_seats"] == 75


def test_normal_user_cannot_add_seats(client, test_db):
    token = login_token(client, test_db, "user-add-seats@example.com")
    event_id = seed_event(test_db, "ADD-SEATS-FORBIDDEN", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 25},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_add_seats(client, test_db):
    event_id = seed_event(test_db, "ADD-SEATS-UNAUTH", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 25}
    )

    assert response.status_code == 401


def test_add_seats_missing_event_returns_404(client, test_db):
    token = login_token(client, test_db, "admin-add-seats-missing@example.com", role="admin")

    response = client.post(
        "/api/events/999999/add-seats",
        json={"seats": 25},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_add_seats_rejects_zero(client, test_db):
    token = login_token(client, test_db, "admin-add-seats-zero@example.com", role="admin")
    event_id = seed_event(test_db, "ADD-SEATS-ZERO", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 0},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422


def test_add_seats_rejects_negative_quantity(client, test_db):
    token = login_token(client, test_db, "admin-add-seats-negative@example.com", role="admin")
    event_id = seed_event(test_db, "ADD-SEATS-NEGATIVE", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": -5},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422


def test_add_seats_rejects_fractional_quantity(client, test_db):
    token = login_token(client, test_db, "admin-add-seats-fractional@example.com", role="admin")
    event_id = seed_event(test_db, "ADD-SEATS-FRACTIONAL", seats=50)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 2.5},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422
