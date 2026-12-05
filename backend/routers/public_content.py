import json

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.public_content import PublicContent
from services import admin_session

router = APIRouter(prefix="/api/v1/public-content", tags=["public-content"])
SECTIONS = {"header", "tracking", "network", "homeAbout", "delivery", "partners",
            "services", "about", "contact", "footer", "policies"}
SECTIONS.update({
    "page-home", "page-tracking", "page-services", "page-industries", "page-blog",
    "page-about-us", "page-contact-us", "page-terms-conditions", "page-privacy-policy",
    "page-data-protection",
})
SECTIONS.update(f"page-services--{slug}" for slug in (
    "domestic-delivery", "international-delivery", "freight-forwarding", "truck-delivery",
    "on-demand-delivery", "next-day-delivery", "same-day-delivery",
    "medical-specialised-delivery", "cross-border-delivery",
))
SECTIONS.update(f"page-industries--{slug}" for slug in (
    "medical-devices-healthcare", "luxury-watches-branded-goods", "corporate-it-laptop-onboarding",
    "electronic-components", "industrial-engineering", "electronics",
))
SECTIONS.update(f"page-about-us--{slug}" for slug in (
    "our-story", "our-team", "certifications-compliance",
))


class SectionUpdate(BaseModel):
    content: dict


@router.get("")
async def list_content(db: AsyncSession = Depends(get_db)):
    rows = await db.scalars(select(PublicContent))
    return {row.section: row.content for row in rows}


@router.put("/{section}")
async def publish_section(section: str, update: SectionUpdate, request: Request,
                          db: AsyncSession = Depends(get_db)):
    token = admin_session.token_from_header(request.headers.get("authorization", ""))
    if not admin_session.verify_token(token):
        raise HTTPException(status_code=401, detail="Admin login required")
    if section not in SECTIONS:
        raise HTTPException(status_code=404, detail="Unknown content section")
    if len(json.dumps(update.content, ensure_ascii=False).encode("utf-8")) > 128_000:
        raise HTTPException(status_code=413, detail="Content section is too large")

    row = await db.get(PublicContent, section)
    if row is None:
        db.add(PublicContent(section=section, content=update.content))
    else:
        row.content = update.content
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Section already changed. Reload and try again.")
    return update.content
