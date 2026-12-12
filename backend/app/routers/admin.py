
from fastapi import APIRouter, Depends

from app.deps import get_current_admin
from app.models import User


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)


@router.get("/dashboard")
def admin_dashboard(
    current_admin: User = Depends(get_current_admin)
):
    return {
        "message": "Welcome to the admin dashboard",
        "admin": current_admin.email
    }
