from app.models import User
def test_register_returns_user_without_password(client):
    r = client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "secret123"
        }
    )

    assert r.status_code == 201

    body = r.json()

    assert body["email"] == "asha@example.com"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_with_duplicate_email_returns_409(client):
    user_data = {
        "name": "Asha",
        "email": "asha@example.com",
        "password": "secret123"
    }

    # First registration should succeed
    first_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    assert first_response.status_code == 201

    # Second registration with the same email should fail
    second_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Email already registered"
    
    
def test_register_with_invalid_email_returns_422(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "invalid-email",
            "password": "secret123"
        }
    )

    assert response.status_code == 422


def test_register_with_short_password_returns_422(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "123"
        }
    )

    assert response.status_code == 422
def test_password_is_stored_as_hash(client, test_db):
    client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "secret123"
        }
    )

    db = test_db()
    try:
        user = db.query(User).filter(
            User.email == "asha@example.com"
        ).first()

        assert user is not None
        assert user.password_hash != "secret123"
        assert user.password_hash.startswith("$2")
    finally:
        db.close()

def test_login_returns_jwt_token(client):
    # First, register a user.
    client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "secret123"
        }
    )

    # Then, log in using the registered credentials.
    response = client.post(
        "/api/auth/login",
        data={
            "username": "asha@example.com",
            "password": "secret123"
        }
    )

    assert response.status_code == 200

    body = response.json()

    assert "access_token" in body
    assert body["token_type"] == "bearer"

def test_login_with_wrong_password_returns_401(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "secret123"
        }
    )

    response = client.post(
        "/api/auth/login",
        data={
            "username": "asha@example.com",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_login_with_unknown_email_returns_401(client):
    response = client.post(
        "/api/auth/login",
        data={
            "username": "unknown@example.com",
            "password": "secret123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"

def test_protected_route_without_token_returns_401(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401
    
def test_admin_route_with_normal_user_returns_403(client):
    # Register a normal user.
    client.post(
        "/api/auth/register",
        json={
            "name": "Asha",
            "email": "asha@example.com",
            "password": "secret123"
        }
    )

    # Login to obtain a JWT token.
    login_response = client.post(
        "/api/auth/login",
        data={
            "username": "asha@example.com",
            "password": "secret123"
        }
    )

    token = login_response.json()["access_token"]

    # Access the admin-only endpoint.
    response = client.get(
        "/api/admin/dashboard",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Admin access required"
