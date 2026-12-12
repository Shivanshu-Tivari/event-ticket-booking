from app.security import verify_password, create_access_token
from sqlalchemy.orm import Session


from app.models import User
from app.schemas import UserCreate
from app.security import hash_password


class EmailAlreadyRegisteredError(Exception):
    pass


def register_user(db: Session, user_data: UserCreate) -> User:
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise EmailAlreadyRegisteredError

    password_hash = hash_password(user_data.password)

    user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=password_hash
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user

def login_user(db: Session, email: str, password: str) -> str | None:
    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        return None

    if not verify_password(password, user.password_hash):
        return None

    access_token = create_access_token(
        data={"sub": user.email}
    )

    return access_token
