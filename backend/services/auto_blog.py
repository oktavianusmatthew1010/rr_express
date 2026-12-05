import asyncio
import json
import logging
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import db_manager
from models.blog_articles import Blog_articles
from models.site_settings import Site_settings
from schemas.aihub import ChatMessage, GenTxtRequest
from services.ai_images import generate_image_file
from services.aihub import AIHubService

logger = logging.getLogger(__name__)

CONFIG_KEY = "auto_blog_config"
STATE_KEY = "auto_blog_state"
SETTING_GROUP = "auto_blog"

# How often the background loop checks whether a post is due
CHECK_INTERVAL_SECONDS = 300

DEFAULT_CONFIG: Dict[str, Any] = {
    "enabled": False,
    "frequency_days": 7,
    "topics": [],
    "audience": "Pemilik Bisnis",
    "focus": "",
    "cta": "",
    "author": "RR Express Team",
    "auto_publish": False,
    "model": "gpt-5.6-luna",
    "ai_image": False,
    "image_model": "gpt-image-2",
}

DEFAULT_STATE: Dict[str, Any] = {
    "last_run_at": None,
    "next_topic_index": 0,
    "last_status": None,
    "last_message": None,
    "last_article_id": None,
}

CATEGORIES = ["AI & ERP", "ERP", "AI & Machine Learning", "Business", "Technology", "Case Study"]

DEFAULT_BLOG_IMAGE = "/images/supplychain_ai.png"

CATEGORY_IMAGES = {
    "AI & ERP": "/images/supplychain_ai.png",
    "ERP": "/images/f963b94f-e5d9-49ec-a676-a6be9486b489.png",
    "AI & Machine Learning": "/images/5b4c8345-fc2c-4e45-a14d-f85d291333af.png",
    "Business": "/images/c7995735-57b3-4d7f-89ba-2be44e9383d2.png",
    "Technology": "/images/f0a88a4c-7823-4474-bca7-ff210a876c3c.png",
    "Case Study": "/images/supplychain_ai.png",
}

# Serialises scheduled and manual runs so the same topic is never generated twice at once
_run_lock = asyncio.Lock()


# ------------------ Settings storage ------------------
async def _get_setting(db: AsyncSession, key: str) -> Optional[Site_settings]:
    result = await db.execute(select(Site_settings).where(Site_settings.setting_key == key))
    return result.scalars().first()


async def _load_json(db: AsyncSession, key: str, defaults: Dict[str, Any]) -> Dict[str, Any]:
    row = await _get_setting(db, key)
    data = dict(defaults)
    if row and row.setting_value:
        try:
            data.update(json.loads(row.setting_value))
        except json.JSONDecodeError:
            logger.warning("Invalid JSON in site setting %s, using defaults", key)
    return data


async def _save_json(db: AsyncSession, key: str, value: Dict[str, Any]) -> None:
    row = await _get_setting(db, key)
    now = datetime.now(timezone.utc)
    if row:
        row.setting_value = json.dumps(value)
        row.updated_at = now
    else:
        db.add(Site_settings(setting_key=key, setting_value=json.dumps(value), setting_group=SETTING_GROUP, updated_at=now))
    await db.commit()


async def get_config(db: AsyncSession) -> Dict[str, Any]:
    return await _load_json(db, CONFIG_KEY, DEFAULT_CONFIG)


async def save_config(db: AsyncSession, config: Dict[str, Any]) -> Dict[str, Any]:
    merged = {**DEFAULT_CONFIG, **{k: v for k, v in config.items() if k in DEFAULT_CONFIG}}
    await _save_json(db, CONFIG_KEY, merged)
    return merged


async def get_state(db: AsyncSession) -> Dict[str, Any]:
    return await _load_json(db, STATE_KEY, DEFAULT_STATE)


def next_run_at(config: Dict[str, Any], state: Dict[str, Any]) -> Optional[datetime]:
    if not config.get("enabled") or not config.get("topics"):
        return None
    last_run = state.get("last_run_at")
    if not last_run:
        return datetime.now(timezone.utc)
    return datetime.fromisoformat(last_run) + timedelta(days=max(1, int(config.get("frequency_days") or 1)))


# ------------------ Article generation ------------------
def _to_slug(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:80].strip("-")


def _strip_json_fence(value: str) -> str:
    text = value.strip()
    text = re.sub(r"^```(?:json)?", "", text, flags=re.IGNORECASE)
    text = re.sub(r"```$", "", text)
    return text.strip()


def _join(value: Any) -> str:
    return ", ".join(str(v) for v in value) if isinstance(value, list) else str(value or "")


def _pick_image(category: str, topic: str) -> str:
    normalized = topic.lower()
    if any(word in normalized for word in ("supply", "inventory", "stok")):
        return "/images/supplychain_ai.png"
    return CATEGORY_IMAGES.get(category, DEFAULT_BLOG_IMAGE)


def _build_prompt(topic: str, config: Dict[str, Any]) -> str:
    focus = config.get("focus") or "perbaikan proses, automasi bisnis, dan manfaat ERP/AI yang praktis"
    cta = config.get("cta") or "Diskusikan kebutuhan bisnis Anda bersama RR Express"
    return f"""
Buat artikel blog berbahasa Indonesia untuk website RR Express.

Topik: {topic}
Audiens: {config.get("audience") or "Pemilik Bisnis"}
Fokus: {focus}
CTA: {cta}

Kembalikan hanya JSON valid tanpa markdown dengan struktur:
{{
  "title": "string",
  "slug": "string",
  "category": "exactly one of: {', '.join(CATEGORIES)}",
  "excerpt": "<p>ringkasan 2 kalimat</p>",
  "content": "<p>intro</p><h2>...</h2><p>...</p>",
  "tags": "tag1, tag2, tag3",
  "meta_title": "maks 60 karakter",
  "meta_description": "maks 155 karakter",
  "meta_keywords": "keyword1, keyword2"
}}

Syarat:
- Gunakan bahasa Indonesia natural dan profesional.
- Panjang konten sekitar 700-900 kata.
- Gunakan heading h2 dan paragraf HTML saja.
- Jangan membuat klaim angka, studi, harga, atau fakta eksternal tanpa konteks.
"""


async def _unique_slug(db: AsyncSession, base: str) -> str:
    slug = base or "artikel"
    suffix = 2
    while (await db.execute(select(Blog_articles.id).where(Blog_articles.slug == slug))).first():
        slug = f"{base}-{suffix}"
        suffix += 1
    return slug


async def generate_article(db: AsyncSession, topic: str, config: Dict[str, Any]) -> Blog_articles:
    """Generate one article for `topic` with the AI service and save it."""
    request = GenTxtRequest(
        model=config.get("model") or DEFAULT_CONFIG["model"],
        # Reasoning models (gpt-5.x) only accept temperature=1 and spend part of max_tokens on reasoning
        temperature=1,
        max_tokens=8000,
        stream=False,
        messages=[
            ChatMessage(
                role="system",
                content="Anda adalah editor blog B2B Indonesia untuk topik AI, ERP, Odoo, automasi bisnis, dan transformasi digital.",
            ),
            ChatMessage(role="user", content=_build_prompt(topic, config)),
        ],
    )
    response = await AIHubService().gentxt(request)

    try:
        parsed = json.loads(_strip_json_fence(response.content))
    except json.JSONDecodeError as exc:
        raise ValueError("AI response was not valid JSON") from exc
    if not parsed.get("title") or not parsed.get("content"):
        raise ValueError("AI response is missing title or content")

    title = str(parsed["title"])
    category = str(parsed.get("category") or "")
    if category not in CATEGORIES:
        category = "Business"
    image_url = _pick_image(category, topic)
    if config.get("ai_image"):
        try:
            image_path = await generate_image_file(f"Blog header image for an article titled: {title}", config.get("image_model") or "gpt-image-2")
            image_url = f"/uploads/images/{image_path.name}"
        except Exception as exc:  # an article with the category image beats no article
            logger.warning("Auto blog image generation failed, using category image: %s", exc)
    now = datetime.now(timezone.utc)
    auto_publish = bool(config.get("auto_publish"))

    article = Blog_articles(
        title=title,
        slug=await _unique_slug(db, _to_slug(str(parsed.get("slug") or title))),
        excerpt=str(parsed.get("excerpt") or ""),
        content=str(parsed["content"]),
        category=category,
        tags=_join(parsed.get("tags")),
        image_url=image_url,
        author=config.get("author") or DEFAULT_CONFIG["author"],
        is_published=auto_publish,
        published_at=now if auto_publish else None,
        meta_title=str(parsed.get("meta_title") or title)[:60],
        meta_description=str(parsed.get("meta_description") or "")[:155],
        meta_keywords=_join(parsed.get("meta_keywords") or parsed.get("tags")),
        og_image=image_url,
        created_at=now,
        updated_at=now,
    )
    db.add(article)
    await db.commit()
    await db.refresh(article)
    logger.info("Auto blog created article %s (%s)", article.id, article.slug)
    return article


async def run_once(db: AsyncSession, topic: Optional[str] = None) -> Dict[str, Any]:
    """Generate the next article in the topic rotation (or for `topic`) and record the result."""
    async with _run_lock:
        config = await get_config(db)
        state = await get_state(db)
        topics = [t for t in config.get("topics", []) if t.strip()]
        rotate = topic is None
        if rotate:
            if not topics:
                raise ValueError("No topics configured")
            index = int(state.get("next_topic_index") or 0) % len(topics)
            topic = topics[index]

        state["last_run_at"] = datetime.now(timezone.utc).isoformat()
        try:
            article = await generate_article(db, topic, config)
        except Exception as exc:
            await db.rollback()
            logger.error("Auto blog generation failed for topic %r: %s", topic, exc)
            state.update(last_status="error", last_message=f"{topic}: {exc}")
            await _save_json(db, STATE_KEY, state)
            raise

        if rotate:
            state["next_topic_index"] = (index + 1) % len(topics)
        state.update(last_status="success", last_message=f"Created \"{article.title}\"", last_article_id=article.id)
        await _save_json(db, STATE_KEY, state)
        return {"id": article.id, "title": article.title, "slug": article.slug, "is_published": article.is_published}


# ------------------ Background scheduler ------------------
async def _tick() -> None:
    async with db_manager.async_session_maker() as db:
        config = await get_config(db)
        due_at = next_run_at(config, await get_state(db))
        if due_at and due_at <= datetime.now(timezone.utc):
            try:
                await run_once(db)
            except Exception:
                # Already recorded in state; a failed run waits a full interval before retrying
                pass


async def scheduler_loop() -> None:
    logger.info("Auto blog scheduler started")
    while True:
        try:
            if db_manager.async_session_maker:
                await _tick()
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            logger.error("Auto blog scheduler error: %s", exc, exc_info=True)
        await asyncio.sleep(CHECK_INTERVAL_SECONDS)
