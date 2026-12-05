import json
import logging
import re
from datetime import datetime, timezone
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.site_settings import Site_settings
from routers.seo_pages import CHANGEFREQS, SITE_URL, SITEMAP_SETTING_KEY, load_sitemap_config, sitemap_entries

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/sitemap", tags=["sitemap"])


# ---------- Pydantic Schemas ----------
def _clean_path(value: str) -> str:
    """Accept '/path' or a full https://rrexpress.com/... URL; store the path."""
    value = value.strip()
    if value.startswith(SITE_URL):
        value = value[len(SITE_URL):] or "/"
    if not value.startswith("/") or re.search(r"\s|://", value):
        raise ValueError(f"'{value}' must be a path on {SITE_URL}, e.g. /blog/my-article")
    return value


def _check_priority(value: Optional[str]) -> Optional[str]:
    if value in (None, ""):
        return None
    if not re.fullmatch(r"(0(\.\d)?|1(\.0)?)", value):
        raise ValueError("priority must be between 0.0 and 1.0")
    return value


def _check_changefreq(value: Optional[str]) -> Optional[str]:
    if value in (None, ""):
        return None
    if value not in CHANGEFREQS:
        raise ValueError(f"changefreq must be one of {', '.join(CHANGEFREQS)}")
    return value


class SitemapOverride(BaseModel):
    priority: Optional[str] = None
    changefreq: Optional[str] = None

    _priority = field_validator("priority")(_check_priority)
    _changefreq = field_validator("changefreq")(_check_changefreq)


class SitemapCustomUrl(BaseModel):
    path: str
    lastmod: Optional[str] = None

    _path = field_validator("path")(_clean_path)


class SitemapConfig(BaseModel):
    excluded: List[str] = []
    overrides: Dict[str, SitemapOverride] = {}
    custom: List[SitemapCustomUrl] = []


class SitemapEntry(BaseModel):
    path: str
    url: str
    source: str
    priority: str
    changefreq: str
    lastmod: Optional[str] = None
    included: bool


class SitemapResponse(BaseModel):
    config: SitemapConfig
    entries: List[SitemapEntry]
    sitemap_url: str


async def _response(db: AsyncSession) -> SitemapResponse:
    return SitemapResponse(
        config=SitemapConfig(**await load_sitemap_config(db)),
        entries=await sitemap_entries(db),
        sitemap_url=f"{SITE_URL}/sitemap.xml",
    )


# ---------- Routes ----------
@router.get("", response_model=SitemapResponse)
async def get_sitemap(db: AsyncSession = Depends(get_db)):
    """All sitemap URLs (automatic and custom) with the admin's edits"""
    return await _response(db)


@router.put("", response_model=SitemapResponse)
async def update_sitemap(data: SitemapConfig, db: AsyncSession = Depends(get_db)):
    """Save excluded URLs, priority/changefreq overrides and custom URLs"""
    config = {
        "excluded": sorted(set(data.excluded)),
        "overrides": {
            path: override.model_dump(exclude_none=True)
            for path, override in data.overrides.items()
            if override.priority or override.changefreq
        },
        "custom": [c.model_dump(exclude_none=True) for c in data.custom],
    }
    try:
        row = await db.scalar(select(Site_settings).where(Site_settings.setting_key == SITEMAP_SETTING_KEY).limit(1))
        now = datetime.now(timezone.utc)
        if row:
            row.setting_value = json.dumps(config)
            row.updated_at = now
        else:
            db.add(Site_settings(setting_key=SITEMAP_SETTING_KEY, setting_value=json.dumps(config), setting_group="seo", updated_at=now))
        await db.commit()
    except Exception as e:
        await db.rollback()
        logger.error(f"Error saving sitemap config: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    return await _response(db)
