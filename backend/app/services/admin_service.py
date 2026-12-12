import os
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from app.models import User
from app.security import hash_password


load_dotenv()


def create_admin(db: Session):
    admin_email = os.getenv("ADMIN_EMAIL")
    admin_password = os.getenv("ADMIN_PASSWORD")

    if not admin_email or not admin_password:
        raise ValueError("Admin credentials are missing from .env")

    existing_admin = db.query(User).filter(
        User.email == admin_email
    ).first()

    if existing_admin:
        return existing_admin

    admin = User(
        name="Administrator",
        email=admin_email,
        password_hash=hash_password(admin_password),
        role="admin"
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)

    return admin