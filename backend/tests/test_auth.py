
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
