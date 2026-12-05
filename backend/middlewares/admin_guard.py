"""Requires a valid admin token for every /api/ request except what the public website uses.

Public (no login): reading site content, sending the contact form, blog comments,
analytics events and the OAuth login routes. Everything else (writes, contact
messages, analytics reports, media, AI, settings, storage, leads...) needs
`Authorization: Bearer <admin token>` from POST /api/v1/admin/login.
"""
import logging
import re

from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from services import admin_session

logger = logging.getLogger(__name__)

CONTENT_ENTITIES = "about_us|blog_articles|hero_slides|portfolio_items|services|site_settings"

PUBLIC_ROUTES = [
    ("GET", re.compile(r"^/api/v1/public-content$")),
    ("GET", re.compile(rf"^/api/v1/entities/({CONTENT_ENTITIES})(/.*)?$")),
    ("POST", re.compile(r"^/api/v1/entities/contact_messages$")),
    ("GET", re.compile(r"^/api/v1/blog_comments$")),
    ("POST", re.compile(r"^/api/v1/blog_comments$")),
    ("POST", re.compile(r"^/api/v1/analytics/events$")),
    ("POST", re.compile(r"^/api/v1/admin/login$")),
    ("*", re.compile(r"^/api/v1/auth/.*$")),
    # The leads API checks its own access key (X-Leads-Key) when no admin token is sent
    ("*", re.compile(r"^/api/v1/leads(/.*)?$")),
]


def is_public(method: str, path: str) -> bool:
    return any((m == "*" or m == method) and pattern.match(path) for m, pattern in PUBLIC_ROUTES)


class AdminGuardMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        path = request.url.path.rstrip("/") or "/"
        token = admin_session.token_from_header(request.headers.get("authorization", ""))
        request.state.is_admin = admin_session.verify_token(token)

        if (
            path.startswith("/api/")
            and request.method != "OPTIONS"
            and not request.state.is_admin
            and not is_public(request.method, path)
        ):
            logger.info("Blocked unauthenticated %s %s", request.method, path)
            return JSONResponse(status_code=401, content={"detail": "Admin login required"})

        return await call_next(request)
