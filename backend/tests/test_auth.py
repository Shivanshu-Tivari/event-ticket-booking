from app.models import User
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