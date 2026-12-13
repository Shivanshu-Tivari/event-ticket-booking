
from datetime import datetime, timezone

from pydantic import AliasChoices, BaseModel, EmailStr, Field, ConfigDict, field_validator


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)
    
class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class EventCreate(BaseModel):
    code: str = Field(min_length=1)
    name: str = Field(min_length=1)
    venue: str = Field(min_length=1)
    category: str = Field(min_length=1)
    date: datetime
    price_paise: int = Field(ge=0)
    total_seats: int = Field(ge=0)

    @field_validator("date")
    @classmethod
    def date_must_be_in_the_future(cls, value: datetime):
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        if value.astimezone(timezone.utc) <= datetime.now(timezone.utc):
            raise ValueError("Event date must be in the future")
        return value


class EventUpdate(BaseModel):
    code: str | None = Field(default=None, min_length=1)
    name: str | None = Field(default=None, min_length=1)
    venue: str | None = Field(default=None, min_length=1)
    category: str | None = Field(default=None, min_length=1)
    date: datetime | None = None
    price_paise: int | None = Field(default=None, ge=0)
    total_seats: int | None = Field(default=None, ge=0)

    @field_validator("date")
    @classmethod
    def date_must_be_in_the_future(cls, value: datetime | None):
        if value is None:
            return value
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        if value.astimezone(timezone.utc) <= datetime.now(timezone.utc):
            raise ValueError("Event date must be in the future")
        return value


class AddSeats(BaseModel):
    seats: int = Field(
        strict=True,
        gt=0,
        validation_alias=AliasChoices("seats", "quantity", "additional_seats")
    )


class BookingCreate(BaseModel):
    event_id: int
    tickets: int = Field(strict=True, gt=0)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EventResponse(BaseModel):
    id: int
    code: str
    name: str
    venue: str
    category: str
    date: datetime
    price_paise: int
    total_seats: int
    available_seats: int

    model_config = ConfigDict(from_attributes=True)

