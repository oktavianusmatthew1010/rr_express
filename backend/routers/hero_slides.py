import json
import logging
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.hero_slides import Hero_slides
from models.site_settings import Site_settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/hero_slides", tags=["hero_slides"])

SETTINGS_KEY = "hero_slider_config"
DEFAULT_SETTINGS = {"interval_seconds": 6}


# ---------- Pydantic Schemas ----------
class Hero_slidesData(BaseModel):
    """Entity data schema (for create/update)"""
    badge: Optional[str] = None
    title: str
    highlight: Optional[str] = None
    subtitle: Optional[str] = None
    bullets: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    cta2_label: Optional[str] = None
    cta2_url: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class Hero_slidesResponse(Hero_slidesData):
    """Entity response schema"""
    id: int

    class Config:
        from_attributes = True


class Hero_slidesListResponse(BaseModel):
    items: List[Hero_slidesResponse]
    total: int


class HeroSliderSettings(BaseModel):
    interval_seconds: int = Field(6, ge=2, le=30)


# ---------- Routes ----------
@router.get("", response_model=Hero_slidesListResponse)
async def query_hero_slides(
    active: bool = Query(False, description="Only active slides (for the public homepage)"),
    db: AsyncSession = Depends(get_db),
):
    """List slides in display order"""
    query = select(Hero_slides).order_by(Hero_slides.sort_order, Hero_slides.id)
    if active:
        query = query.where(Hero_slides.is_active.isnot(False))
    items = (await db.scalars(query)).all()
    return {"items": items, "total": len(items)}


@router.get("/settings", response_model=HeroSliderSettings)
async def get_hero_slider_settings(db: AsyncSession = Depends(get_db)):
    """Slider settings (autoplay interval)"""
    raw = await db.scalar(select(Site_settings.setting_value).where(Site_settings.setting_key == SETTINGS_KEY).limit(1))
    try:
        return HeroSliderSettings(**{**DEFAULT_SETTINGS, **(json.loads(raw) if raw else {})})
    except (TypeError, ValueError):
        return HeroSliderSettings(**DEFAULT_SETTINGS)


@router.put("/settings", response_model=HeroSliderSettings)
async def update_hero_slider_settings(data: HeroSliderSettings, db: AsyncSession = Depends(get_db)):
    """Save slider settings"""
    row = await db.scalar(select(Site_settings).where(Site_settings.setting_key == SETTINGS_KEY).limit(1))
    now = datetime.now(timezone.utc)
    if row:
        row.setting_value = data.model_dump_json()
        row.updated_at = now
    else:
        db.add(Site_settings(setting_key=SETTINGS_KEY, setting_value=data.model_dump_json(), setting_group="homepage", updated_at=now))
    await db.commit()
    return data


@router.get("/{id}", response_model=Hero_slidesResponse)
async def get_hero_slide(id: int, db: AsyncSession = Depends(get_db)):
    """Get a single slide"""
    slide = await db.get(Hero_slides, id)
    if not slide:
        raise HTTPException(status_code=404, detail="Hero slide not found")
    return slide


@router.post("", response_model=Hero_slidesResponse, status_code=201)
async def create_hero_slide(data: Hero_slidesData, db: AsyncSession = Depends(get_db)):
    """Create a slide"""
    now = datetime.now(timezone.utc)
    slide = Hero_slides(**{**data.model_dump(), "created_at": data.created_at or now, "updated_at": now})
    db.add(slide)
    await db.commit()
    await db.refresh(slide)
    logger.info(f"Hero slide created with id: {slide.id}")
    return slide


@router.put("/{id}", response_model=Hero_slidesResponse)
async def update_hero_slide(id: int, data: Hero_slidesData, db: AsyncSession = Depends(get_db)):
    """Update a slide (full replace of editable fields)"""
    slide = await db.get(Hero_slides, id)
    if not slide:
        raise HTTPException(status_code=404, detail="Hero slide not found")
    for key, value in data.model_dump(exclude={"created_at"}).items():
        setattr(slide, key, value)
    slide.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(slide)
    return slide


@router.delete("/{id}")
async def delete_hero_slide(id: int, db: AsyncSession = Depends(get_db)):
    """Delete a slide"""
    slide = await db.get(Hero_slides, id)
    if not slide:
        raise HTTPException(status_code=404, detail="Hero slide not found")
    await db.delete(slide)
    await db.commit()
    return {"message": "Hero slide deleted successfully", "id": id}
