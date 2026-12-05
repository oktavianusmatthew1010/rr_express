import logging

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from services import admin_session

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/admin", tags=["admin_auth"])


# ---------- Pydantic Schemas ----------
class AdminLoginRequest(BaseModel):
    username: str
    password: str


class AdminLoginResponse(BaseModel):
    token: str
    expires_at: int


def client_ip(request: Request) -> str:
    """Real client IP as set by nginx (X-Real-IP), else the socket address."""
    return request.headers.get("x-real-ip") or (request.client.host if request.client else "unknown")


# ---------- Routes ----------
@router.post("/login", response_model=AdminLoginResponse)
def admin_login(data: AdminLoginRequest, request: Request):
    """Check the admin username/password on the server and issue a 12-hour session token"""
    ip = client_ip(request)
    if not admin_session.is_configured():
        raise HTTPException(status_code=503, detail="Admin login is not configured on the server")
    if admin_session.too_many_failures(ip):
        logger.warning("Admin login blocked for %s: too many failed attempts", ip)
        raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")
    if not admin_session.check_credentials(data.username, data.password):
        admin_session.record_failure(ip)
        logger.warning("Failed admin login from %s", ip)
        raise HTTPException(status_code=401, detail="Invalid username or password")
    admin_session.clear_failures(ip)
    token, expires_at = admin_session.create_token()
    logger.info("Admin login from %s", ip)
    return AdminLoginResponse(token=token, expires_at=expires_at)


@router.get("/session")
def admin_session_check(request: Request):
    """200 when the request carries a valid admin token (the guard middleware enforces it)"""
    return {"authenticated": True}
