import hashlib
import logging
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import distinct, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.visitor_events import Visitor_events

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])


class AnalyticsEventCreate(BaseModel):
    event_type: str = Field(..., pattern="^(page_view|click)$")
    session_id: str = Field(..., min_length=8, max_length=96)
    visitor_id: Optional[str] = Field(None, max_length=96)
    page_path: str = Field(..., min_length=1, max_length=512)
    page_title: Optional[str] = Field(None, max_length=255)
    referrer: Optional[str] = Field(None, max_length=1024)
    target_tag: Optional[str] = Field(None, max_length=32)
    target_text: Optional[str] = Field(None, max_length=255)
    target_href: Optional[str] = Field(None, max_length=1024)


class AnalyticsEventResponse(BaseModel):
    id: int
    event_type: str
    session_id: str
    visitor_id: Optional[str] = None
    page_path: str
    page_title: Optional[str] = None
    referrer: Optional[str] = None
    region: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    target_tag: Optional[str] = None
    target_text: Optional[str] = None
    target_href: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AnalyticsListResponse(BaseModel):
    items: List[AnalyticsEventResponse]
    total: int
    skip: int
    limit: int


class AnalyticsBreakdownItem(BaseModel):
    name: str
    count: int


class AnalyticsSummaryResponse(BaseModel):
    total_events: int
    total_visits: int
    unique_visitors: int
    total_clicks: int
    pages: List[AnalyticsBreakdownItem]
    regions: List[AnalyticsBreakdownItem]
    clicks: List[AnalyticsBreakdownItem]


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "unknown"


def _hash_ip(ip: str) -> str:
    return hashlib.sha256(ip.encode("utf-8")).hexdigest()


def _first_header(request: Request, *names: str) -> Optional[str]:
    for name in names:
        value = request.headers.get(name)
        if value:
            return value.strip()
    return None


def _location_from_headers(request: Request) -> tuple[Optional[str], Optional[str], Optional[str]]:
    country = _first_header(
        request,
        "cf-ipcountry",
        "cloudfront-viewer-country",
        "x-vercel-ip-country",
    )
    region = _first_header(
        request,
        "cf-region",
        "cloudfront-viewer-country-region-name",
        "cloudfront-viewer-country-region",
        "x-vercel-ip-country-region",
    )
    city = _first_header(request, "cf-ipcity", "x-vercel-ip-city")

    display_region = ", ".join(part for part in (city, region, country) if part)
    return (display_region or country or "Unknown", country, city)


def _parse_datetime(value: Optional[str], field_name: str) -> Optional[datetime]:
    if not value:
        return None
    try:
        normalized = value.replace("Z", "+00:00")
        parsed = datetime.fromisoformat(normalized)
        if parsed.tzinfo is None:
            return parsed.replace(tzinfo=timezone.utc)
        return parsed
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid {field_name}") from exc


def _apply_filters(query, start_at, end_at, event_type, page_path, region, search):
    if start_at:
        query = query.where(Visitor_events.created_at >= start_at)
    if end_at:
        query = query.where(Visitor_events.created_at < end_at)
    if event_type:
        query = query.where(Visitor_events.event_type == event_type)
    if page_path:
        query = query.where(Visitor_events.page_path == page_path)
    if region:
        query = query.where(Visitor_events.region == region)
    if search:
        pattern = f"%{search}%"
        query = query.where(
            (Visitor_events.page_path.ilike(pattern))
            | (Visitor_events.page_title.ilike(pattern))
            | (Visitor_events.target_text.ilike(pattern))
            | (Visitor_events.target_href.ilike(pattern))
        )
    return query


@router.post("/events", status_code=201)
async def create_analytics_event(
    data: AnalyticsEventCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Capture a public page view or click event."""
    if data.page_path.startswith("/admin") or data.page_path.startswith("/auth"):
        return {"message": "Ignored"}

    region, country, city = _location_from_headers(request)
    try:
        event = Visitor_events(
            event_type=data.event_type,
            session_id=data.session_id,
            visitor_id=data.visitor_id,
            page_path=data.page_path,
            page_title=data.page_title,
            referrer=data.referrer,
            region=region,
            country=country,
            city=city,
            target_tag=data.target_tag,
            target_text=data.target_text,
            target_href=data.target_href,
            user_agent=request.headers.get("user-agent"),
            ip_hash=_hash_ip(_client_ip(request)),
            created_at=datetime.now(timezone.utc),
        )
        db.add(event)
        await db.commit()
        return {"message": "Tracked"}
    except Exception as e:
        await db.rollback()
        logger.error(f"Failed to create analytics event: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to track event")


@router.get("/events", response_model=AnalyticsListResponse)
async def list_analytics_events(
    start_at: Optional[str] = Query(None),
    end_at: Optional[str] = Query(None),
    event_type: Optional[str] = Query(None, pattern="^(page_view|click)$"),
    page_path: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    """List tracked events for the admin analytics view."""
    start = _parse_datetime(start_at, "start_at")
    end = _parse_datetime(end_at, "end_at")
    filtered = _apply_filters(select(Visitor_events), start, end, event_type, page_path, region, search)
    count_query = _apply_filters(select(func.count(Visitor_events.id)), start, end, event_type, page_path, region, search)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(filtered.order_by(Visitor_events.created_at.desc()).offset(skip).limit(limit))
    return {"items": result.scalars().all(), "total": total, "skip": skip, "limit": limit}


@router.get("/summary", response_model=AnalyticsSummaryResponse)
async def analytics_summary(
    start_at: Optional[str] = Query(None),
    end_at: Optional[str] = Query(None),
    event_type: Optional[str] = Query(None, pattern="^(page_view|click)$"),
    page_path: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Summarize visits, visitors, regions, pages, and clicked targets."""
    start = _parse_datetime(start_at, "start_at")
    end = _parse_datetime(end_at, "end_at")

    total_events_query = _apply_filters(
        select(func.count(Visitor_events.id)), start, end, event_type, page_path, region, search
    )
    total_visits_query = _apply_filters(
        select(func.count(Visitor_events.id)), start, end, "page_view", page_path, region, search
    )
    unique_visitors_query = _apply_filters(
        select(func.count(distinct(Visitor_events.session_id))), start, end, None, page_path, region, search
    )
    total_clicks_query = _apply_filters(
        select(func.count(Visitor_events.id)), start, end, "click", page_path, region, search
    )

    pages_query = _apply_filters(
        select(Visitor_events.page_path, func.count(Visitor_events.id))
        .where(Visitor_events.event_type == "page_view")
        .group_by(Visitor_events.page_path)
        .order_by(func.count(Visitor_events.id).desc())
        .limit(10),
        start,
        end,
        None,
        page_path,
        region,
        search,
    )
    regions_query = _apply_filters(
        select(Visitor_events.region, func.count(Visitor_events.id))
        .group_by(Visitor_events.region)
        .order_by(func.count(Visitor_events.id).desc())
        .limit(10),
        start,
        end,
        event_type,
        page_path,
        region,
        search,
    )
    clicks_query = _apply_filters(
        select(Visitor_events.target_text, func.count(Visitor_events.id))
        .where(Visitor_events.event_type == "click")
        .where(Visitor_events.target_text.isnot(None))
        .group_by(Visitor_events.target_text)
        .order_by(func.count(Visitor_events.id).desc())
        .limit(10),
        start,
        end,
        None,
        page_path,
        region,
        search,
    )

    total_events = (await db.execute(total_events_query)).scalar() or 0
    total_visits = (await db.execute(total_visits_query)).scalar() or 0
    unique_visitors = (await db.execute(unique_visitors_query)).scalar() or 0
    total_clicks = (await db.execute(total_clicks_query)).scalar() or 0
    pages = [{"name": row[0] or "Unknown", "count": row[1]} for row in (await db.execute(pages_query)).all()]
    regions = [{"name": row[0] or "Unknown", "count": row[1]} for row in (await db.execute(regions_query)).all()]
    clicks = [{"name": row[0] or "Unknown", "count": row[1]} for row in (await db.execute(clicks_query)).all()]

    return {
        "total_events": total_events,
        "total_visits": total_visits,
        "unique_visitors": unique_visitors,
        "total_clicks": total_clicks,
        "pages": pages,
        "regions": regions,
        "clicks": clicks,
    }
