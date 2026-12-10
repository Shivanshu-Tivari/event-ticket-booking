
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
