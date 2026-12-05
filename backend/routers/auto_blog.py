import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services import auto_blog

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/auto_blog", tags=["auto_blog"])


# ---------- Pydantic Schemas ----------
class AutoBlogConfig(BaseModel):
    enabled: bool = False
    frequency_days: int = Field(7, ge=1, le=90)
    topics: List[str] = []
    audience: str = ""
    focus: str = ""
    cta: str = ""
    author: str = ""
    auto_publish: bool = False
    model: str = ""
    ai_image: bool = False
    image_model: str = "gpt-image-2"


class AutoBlogState(BaseModel):
    last_run_at: Optional[str] = None
    next_topic_index: int = 0
    last_status: Optional[str] = None
    last_message: Optional[str] = None
    last_article_id: Optional[int] = None
    next_run_at: Optional[str] = None


class AutoBlogSettingsResponse(BaseModel):
    config: AutoBlogConfig
    state: AutoBlogState


class AutoBlogRunRequest(BaseModel):
    topic: Optional[str] = None


async def _settings_response(db: AsyncSession) -> AutoBlogSettingsResponse:
    config = await auto_blog.get_config(db)
    state = await auto_blog.get_state(db)
    due_at = auto_blog.next_run_at(config, state)
    return AutoBlogSettingsResponse(
        config=AutoBlogConfig(**config),
        state=AutoBlogState(**state, next_run_at=due_at.isoformat() if due_at else None),
    )


# ---------- Routes ----------
@router.get("/settings", response_model=AutoBlogSettingsResponse)
async def get_auto_blog_settings(db: AsyncSession = Depends(get_db)):
    """Get auto blog configuration and last run status"""
    return await _settings_response(db)


@router.put("/settings", response_model=AutoBlogSettingsResponse)
async def update_auto_blog_settings(data: AutoBlogConfig, db: AsyncSession = Depends(get_db)):
    """Save auto blog configuration"""
    config = data.model_dump()
    config["topics"] = [t.strip() for t in config["topics"] if t.strip()]
    await auto_blog.save_config(db, config)
    return await _settings_response(db)


@router.post("/run")
async def run_auto_blog(request: AutoBlogRunRequest, db: AsyncSession = Depends(get_db)):
    """Generate one article now (next topic in rotation, or the given topic)"""
    topic = (request.topic or "").strip() or None
    try:
        return await auto_blog.run_once(db, topic)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Auto blog run failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=502, detail=f"Generation failed: {str(e)}")
