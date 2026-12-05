"""Server-side SEO for the public SPA pages.

The React app sets meta tags with react-helmet in the browser, which crawlers and
link-preview bots (Facebook, WhatsApp, LinkedIn, X) never see. nginx routes the
public content URLs here; we return the built frontend index.html with the page's
<title>, meta, Open Graph, Twitter, canonical and JSON-LD tags already in <head>.

Mirrors the frontend logic in src/lib/seo.ts, src/components/SEO.tsx and the page
components, so the server tags match what Helmet renders. Injected tags carry
data-rh="true" so Helmet replaces them instead of duplicating them.
"""

import html
import json
import logging
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, Depends
from fastapi.responses import HTMLResponse, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.blog_articles import Blog_articles
from models.portfolio_items import Portfolio_items
from models.services import Services
from models.site_settings import Site_settings

logger = logging.getLogger(__name__)

router = APIRouter(tags=["seo_pages"], include_in_schema=False)

INDEX_HTML = Path(
    os.environ.get(
        "FRONTEND_INDEX_HTML",
        Path(__file__).resolve().parents[2] / "frontend" / "dist" / "index.html",
    )
)

SITE_URL = "https://rrexpress.com"
SITE_NAME = "RR Express"
DEFAULT_DESCRIPTION = (
    "RR Express - AI ERP system & chatbot provider in Indonesia. Custom AI development, "
    "intelligent automation, OCR solutions, AI report generator, and comprehensive Odoo ERP implementation."
)
DEFAULT_IMAGE = "/og-image.png"
META_DESCRIPTION_MAX = 160
BLOG_FALLBACK_IMAGE = "/images/5b4c8345-fc2c-4e45-a14d-f85d291333af.png"
PORTFOLIO_FALLBACK_IMAGE = "/images/f0a88a4c-7823-4474-bca7-ff210a876c3c.png"

# Page defaults, copied from the page components (About.tsx, Services.tsx, Portfolio.tsx, Blog.tsx)
STATIC_PAGES: dict[str, dict[str, str]] = {
    "about": {
        "title": "About Us - AI & ERP Company Indonesia",
        "description": "Learn about RR Express — Indonesia's trusted AI engineers and Odoo ERP specialists. 10+ years experience, 150+ projects delivered, 50+ happy clients. Custom AI chatbot, ERP system, and automation solutions.",
        "keywords": "about RR Express, AI company Indonesia, Odoo ERP partner Indonesia, AI engineers, ERP specialists, technology company Indonesia, AI chatbot developer, ERP system provider",
        "url": f"{SITE_URL}/about",
        "og_type": "website",
    },
    "services": {
        "title": "AI Solutions & Odoo ERP Services Indonesia",
        "description": "RR Express provides AI chatbot development, custom AI solutions, OCR, AI report generators, meeting MOM AI, and Odoo ERP services in Indonesia. Setup, custom modules, integration, and support.",
        "keywords": "AI services Indonesia, Odoo ERP services Indonesia, ERP system Indonesia, AI chatbot Indonesia, AI report generator, custom AI development, AI automation, OCR solutions, meeting MOM AI, Odoo setup, Odoo custom module, Odoo integration, ERP maintenance, machine learning, business automation Indonesia",
        "url": f"{SITE_URL}/services",
        "og_type": "website",
    },
    "portfolio": {
        "title": "Portfolio - AI & ERP Case Studies Indonesia",
        "description": "Explore RR Express's portfolio of successful AI and custom software projects in Indonesia. Real case studies with measurable results.",
        "keywords": "AI portfolio Indonesia, Odoo ERP projects, AI case studies, OCR document system, AI report generator, business automation projects Indonesia",
        "url": f"{SITE_URL}/portfolio",
        "og_type": "website",
    },
    "blog": {
        "title": "Blog - AI, ERP & Technology Insights Indonesia",
        "description": "Expert insights on AI chatbot development, Odoo ERP implementation, OCR technology, and business automation in Indonesia from RR Express's team. Tutorials, best practices, and industry trends.",
        "keywords": "AI blog Indonesia, Odoo ERP blog, AI chatbot articles, AI report generator guide, OCR technology, meeting automation, ERP system Indonesia, AI tutorials, ERP best practices, digital transformation Indonesia",
        "url": f"{SITE_URL}/blog",
        "og_type": "blog",
    },
}

# Tags in the built index.html that the page-specific block replaces
_REPLACED_HEAD_TAGS = re.compile(
    r"""\s*(?:<title>.*?</title>"""
    r"""|<meta\s+(?:name|property)="(?:description|keywords|author|robots|og:[^"]*|twitter:[^"]*|theme-color|application-name)"[^>]*>"""
    r"""|<link\s+rel="canonical"[^>]*>)""",
    re.IGNORECASE | re.DOTALL,
)


# ---------- Helpers mirroring src/lib/seo.ts ----------
def to_slug(value: Optional[str]) -> str:
    return re.sub(r"(^-|-$)", "", re.sub(r"[^a-z0-9]+", "-", (value or "").lower()))


def entity_slug(item: Any) -> str:
    return to_slug(item.slug) or to_slug(item.title)


def html_to_text(value: Optional[str]) -> str:
    text = re.sub(r"<[^>]+>", " ", value or "")
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def plain_description(value: Optional[str], max_len: int = META_DESCRIPTION_MAX) -> str:
    text = html_to_text(value)
    if len(text) <= max_len:
        return text
    return re.sub(r"\s+\S*$", "", text[: max_len - 1]) + "…"


def absolute_url(url: str) -> str:
    return url if url.startswith("http") else f"{SITE_URL}{url}"


def build_seo(seo: Any, defaults: dict[str, Any]) -> dict[str, Any]:
    """Admin overrides win, page defaults fill the gaps (buildSeoProps + SEO.tsx)."""
    get = (lambda k: (seo.get(k) if isinstance(seo, dict) else getattr(seo, k, None)) or None) if seo else (lambda k: None)
    canonical = get("canonical_url") or defaults["url"]
    return {
        "title": get("meta_title") or f"{defaults['title']} | {SITE_NAME}",
        "description": get("meta_description") or defaults.get("description") or DEFAULT_DESCRIPTION,
        "keywords": get("meta_keywords") or defaults.get("keywords"),
        "image": absolute_url(get("og_image") or defaults.get("image") or DEFAULT_IMAGE),
        "canonical": canonical,
        "noindex": get("noindex") is True,
        "og_type": defaults.get("og_type", "website"),
    }


def render_head(seo: dict[str, Any], structured_data: Optional[dict] = None) -> str:
    esc = lambda v: html.escape(str(v), quote=True)  # noqa: E731
    tags = [f"<title>{esc(seo['title'])}</title>"]
    metas = [
        ("name", "description", seo["description"]),
        ("name", "keywords", seo["keywords"]),
        ("name", "author", "RR Express"),
        ("name", "robots", "noindex, nofollow" if seo["noindex"] else "index, follow"),
        ("property", "og:type", seo["og_type"]),
        ("property", "og:title", seo["title"]),
        ("property", "og:description", seo["description"]),
        ("property", "og:image", seo["image"]),
        ("property", "og:url", seo["canonical"]),
        ("property", "og:site_name", SITE_NAME),
        ("property", "og:locale", "en_US"),
        ("name", "twitter:card", "summary_large_image"),
        ("name", "twitter:title", seo["title"]),
        ("name", "twitter:description", seo["description"]),
        ("name", "twitter:image", seo["image"]),
        ("name", "theme-color", "#2563eb"),
        ("name", "application-name", SITE_NAME),
    ]
    tags += [f'<meta data-rh="true" {attr}="{name}" content="{esc(value)}" />' for attr, name, value in metas if value]
    tags.append(f'<link data-rh="true" rel="canonical" href="{esc(seo["canonical"])}" />')
    if structured_data:
        # "</" must not appear inside a <script> block
        payload = json.dumps(structured_data, ensure_ascii=False).replace("</", "<\\/")
        tags.append(f'<script data-rh="true" type="application/ld+json">{payload}</script>')
    return "\n    ".join(tags)


def breadcrumb(*items: tuple[str, str]) -> dict:
    return {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": name, "item": url}
            for i, (name, url) in enumerate([("Home", f"{SITE_URL}/"), *items], start=1)
        ],
    }


def read_index_html() -> Optional[str]:
    try:
        return INDEX_HTML.read_text(encoding="utf-8")
    except OSError as exc:
        logger.error("Cannot read frontend index.html at %s: %s", INDEX_HTML, exc)
        return None


def page_response(
    seo: Optional[dict] = None, structured_data: Optional[dict] = None, status_code: int = 200
) -> HTMLResponse:
    """index.html with the page's head tags; unchanged when there is nothing to inject."""
    page = read_index_html()
    if page is None:
        return HTMLResponse("Service temporarily unavailable", status_code=503)
    if seo:
        page = _REPLACED_HEAD_TAGS.sub("", page)
        page = re.sub(r"\s*</head>", lambda _: f"\n    {render_head(seo, structured_data)}\n  </head>", page, count=1)
    return HTMLResponse(page, status_code=status_code, headers={"Cache-Control": "no-cache"})


async def load_page_seo(db: AsyncSession, page: str) -> dict:
    """Admin SEO for a static page, stored in site_settings as JSON under seo_page_<page>."""
    raw = await db.scalar(
        select(Site_settings.setting_value).where(Site_settings.setting_key == f"seo_page_{page}").limit(1)
    )
    try:
        return json.loads(raw) if raw else {}
    except (TypeError, ValueError):
        return {}


async def static_page(db: AsyncSession, page: str) -> HTMLResponse:
    try:
        seo = build_seo(await load_page_seo(db, page), STATIC_PAGES[page])
    except Exception as exc:  # never break the page over SEO
        logger.error("SEO lookup failed for /%s: %s", page, exc)
        return page_response()
    return page_response(seo, {"@context": "https://schema.org", "@graph": [breadcrumb((page.capitalize(), STATIC_PAGES[page]["url"]))]})


# ---------- Routes ----------
@router.get("/about", response_class=HTMLResponse)
async def about_page(db: AsyncSession = Depends(get_db)):
    return await static_page(db, "about")


@router.get("/services", response_class=HTMLResponse)
async def services_page(db: AsyncSession = Depends(get_db)):
    return await static_page(db, "services")


@router.get("/portfolio", response_class=HTMLResponse)
async def portfolio_page(db: AsyncSession = Depends(get_db)):
    return await static_page(db, "portfolio")


@router.get("/blog", response_class=HTMLResponse)
async def blog_page(db: AsyncSession = Depends(get_db)):
    return await static_page(db, "blog")


def is_live(article: Blog_articles) -> bool:
    """Published and not scheduled for later (same rule as the public blog list)."""
    if article.is_published is False:
        return False
    published = article.published_at
    if published is None:
        return True
    if published.tzinfo is None:  # SQLite drops the timezone; values are stored in UTC
        published = published.replace(tzinfo=timezone.utc)
    return published <= datetime.now(timezone.utc)


@router.get("/blog/{slug}", response_class=HTMLResponse)
async def blog_article_page(slug: str, db: AsyncSession = Depends(get_db)):
    try:
        article = await db.scalar(
            select(Blog_articles)
            .where(Blog_articles.slug == slug, Blog_articles.is_published.isnot(False))
            .limit(1)
        )
    except Exception as exc:
        logger.error("SEO lookup failed for /blog/%s: %s", slug, exc)
        return page_response()
    if not article or not is_live(article):
        # Real 404 so search engines drop unknown or not-yet-published URLs
        return page_response(status_code=404)

    tags = [t.strip() for t in (article.tags or "").split(",") if t.strip()]
    url = f"{SITE_URL}/blog/{article.slug}"
    seo = build_seo(article, {
        "title": article.title,
        "description": html_to_text(article.excerpt),
        "keywords": ", ".join([*tags, "RR Express", "AI solutions", "Odoo ERP"]),
        "url": url,
        "image": article.image_url or BLOG_FALLBACK_IMAGE,
        "og_type": "article",
    })
    published = article.published_at or article.created_at
    modified = article.updated_at or published
    posting = {
        "@type": "BlogPosting",
        "headline": article.title,
        "description": seo["description"],
        "image": seo["image"],
        "url": seo["canonical"],
        "mainEntityOfPage": {"@type": "WebPage", "@id": seo["canonical"]},
        "author": {"@type": "Organization", "name": article.author or "RR Express Team", "url": SITE_URL},
        "publisher": {
            "@type": "Organization",
            "name": SITE_NAME,
            "url": SITE_URL,
            "logo": {"@type": "ImageObject", "url": f"{SITE_URL}/og-image.png"},
        },
        "keywords": article.meta_keywords or ", ".join(tags),
        "articleSection": article.category or "Blog",
        "wordCount": len((article.content or "").split()),
    }
    if published:
        posting["datePublished"] = published.isoformat()
    if modified:
        posting["dateModified"] = modified.isoformat()
    return page_response(seo, {
        "@context": "https://schema.org",
        "@graph": [breadcrumb(("Blog", f"{SITE_URL}/blog"), (article.title, url)), posting],
    })


async def find_by_slug(db: AsyncSession, model: Any, slug: str) -> Any:
    """Custom slug first, then the old title-based URL (same matching as the detail pages)."""
    items = (await db.scalars(select(model).where(model.is_active.isnot(False)))).all()
    return next((i for i in items if entity_slug(i) == slug), None) or next(
        (i for i in items if to_slug(i.title) == slug), None
    )


@router.get("/services/{slug}", response_class=HTMLResponse)
async def service_detail_page(slug: str, db: AsyncSession = Depends(get_db)):
    try:
        service = await find_by_slug(db, Services, slug)
    except Exception as exc:
        logger.error("SEO lookup failed for /services/%s: %s", slug, exc)
        service = None
    if not service:
        return page_response()

    features = [f.strip() for f in (service.features or "").split(",") if f.strip()]
    seo = build_seo(service, {
        "title": f"{service.title} - Custom Software Indonesia",
        "description": plain_description(service.description),
        "keywords": f"{service.title}, {', '.join(features)}, Indonesia, RR Express",
        "url": f"{SITE_URL}/services/{entity_slug(service)}",
        "image": service.image_url,
    })
    return page_response(seo, {
        "@context": "https://schema.org",
        "@graph": [
            breadcrumb(("Services", f"{SITE_URL}/services"), (service.title, seo["canonical"])),
            {
                "@type": "Service",
                "name": service.title,
                "description": seo["description"],
                "provider": {"@type": "Organization", "name": "RR Express", "url": SITE_URL},
                "areaServed": "ID",
            },
        ],
    })


@router.get("/portfolio/{slug}", response_class=HTMLResponse)
async def portfolio_detail_page(slug: str, db: AsyncSession = Depends(get_db)):
    try:
        project = await find_by_slug(db, Portfolio_items, slug)
    except Exception as exc:
        logger.error("SEO lookup failed for /portfolio/%s: %s", slug, exc)
        project = None
    if not project:
        return page_response()

    technologies = [t.strip() for t in (project.technologies or "").split(",") if t.strip()]
    seo = build_seo(project, {
        "title": f"{project.title} - Portfolio",
        "description": plain_description(project.description) or f"Case study: {project.title} by RR Express Indonesia.",
        "keywords": f"{project.title}, {project.category or ''}, {', '.join(technologies)}, Indonesia, RR Express",
        "url": f"{SITE_URL}/portfolio/{entity_slug(project)}",
        "image": project.image_url or PORTFOLIO_FALLBACK_IMAGE,
    })
    work = {
        "@type": "CreativeWork",
        "name": project.title,
        "description": seo["description"],
        "creator": {"@type": "Organization", "name": "RR Express", "url": SITE_URL},
    }
    if project.image_url:
        work["image"] = absolute_url(project.image_url)
    if project.category:
        work["genre"] = project.category
    return page_response(seo, {
        "@context": "https://schema.org",
        "@graph": [breadcrumb(("Portfolio", f"{SITE_URL}/portfolio"), (project.title, seo["canonical"])), work],
    })


# ---------- Sitemap ----------
SITEMAP_SETTING_KEY = "sitemap_config"
SITEMAP_STATIC_PATHS = [
    ("/", "1.0", "weekly"),
    ("/services", "0.9", "monthly"),
    ("/portfolio", "0.8", "monthly"),
    ("/blog", "0.8", "daily"),
    ("/about", "0.6", "monthly"),
    ("/contact", "0.6", "yearly"),
]
CHANGEFREQS = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]


def indexable(item: Any, path: str) -> bool:
    """Skip pages marked noindex or whose canonical points somewhere else."""
    if getattr(item, "noindex", None) is True:
        return False
    canonical = (getattr(item, "canonical_url", None) or "").strip()
    return not canonical or canonical.rstrip("/") == (SITE_URL + path).rstrip("/")


def sitemap_entry(path: str, source: str, priority: str, changefreq: str, lastmod: Optional[datetime] = None) -> dict:
    return {
        "path": path,
        "source": source,
        "priority": priority,
        "changefreq": changefreq,
        "lastmod": lastmod.date().isoformat() if lastmod else None,
    }


async def load_sitemap_config(db: AsyncSession) -> dict:
    """Admin edits, stored in site_settings as JSON: excluded paths, per-path overrides, custom URLs."""
    raw = await db.scalar(
        select(Site_settings.setting_value).where(Site_settings.setting_key == SITEMAP_SETTING_KEY).limit(1)
    )
    try:
        config = json.loads(raw) if raw else {}
    except (TypeError, ValueError):
        config = {}
    return {"excluded": config.get("excluded", []), "overrides": config.get("overrides", {}), "custom": config.get("custom", [])}


async def auto_sitemap_entries(db: AsyncSession) -> list[dict]:
    """Every public page the site currently has."""
    entries = [sitemap_entry(path, "page", priority, freq) for path, priority, freq in SITEMAP_STATIC_PATHS]
    for model, prefix, source, priority in (
        (Services, "/services", "service", "0.8"),
        (Portfolio_items, "/portfolio", "portfolio", "0.7"),
    ):
        for item in (await db.scalars(select(model).where(model.is_active.isnot(False)))).all():
            path = f"{prefix}/{entity_slug(item)}"
            if entity_slug(item) and indexable(item, path):
                entries.append(sitemap_entry(path, source, priority, "monthly", item.updated_at))

    articles = (await db.scalars(select(Blog_articles).where(Blog_articles.is_published.isnot(False)))).all()
    for article in sorted(articles, key=lambda a: a.published_at or a.created_at or datetime.min, reverse=True):
        path = f"/blog/{article.slug}"
        if article.slug and is_live(article) and indexable(article, path):
            entries.append(sitemap_entry(path, "blog", "0.7", "monthly", article.updated_at or article.published_at))
    return entries


async def sitemap_entries(db: AsyncSession) -> list[dict]:
    """Automatic entries with the admin's edits applied; `included` says whether each one is published."""
    config = await load_sitemap_config(db)
    excluded = set(config["excluded"])
    entries = await auto_sitemap_entries(db)
    known = {e["path"] for e in entries}
    for custom in config["custom"]:
        if custom.get("path") and custom["path"] not in known:
            entries.append({**sitemap_entry(custom["path"], "custom", "0.5", "monthly"), "lastmod": custom.get("lastmod")})
            known.add(custom["path"])
    for entry in entries:
        entry.update({k: v for k, v in config["overrides"].get(entry["path"], {}).items() if k in ("priority", "changefreq") and v})
        entry["included"] = entry["path"] not in excluded
        entry["url"] = SITE_URL + entry["path"]
    return entries


@router.api_route("/sitemap.xml", methods=["GET", "HEAD"])
async def sitemap(db: AsyncSession = Depends(get_db)):
    """Built from the database on each request so new articles and admin edits appear without a rebuild."""
    try:
        entries = [e for e in await sitemap_entries(db) if e["included"]]
    except Exception as exc:  # still serve the static pages
        logger.error("Sitemap lookup failed: %s", exc)
        entries = [{**sitemap_entry(path, "page", p, f), "url": SITE_URL + path} for path, p, f in SITEMAP_STATIC_PATHS]

    urls = []
    for entry in entries:
        parts = [f"    <loc>{html.escape(entry['url'])}</loc>"]
        if entry["lastmod"]:
            parts.append(f"    <lastmod>{entry['lastmod']}</lastmod>")
        parts.append(f"    <changefreq>{entry['changefreq']}</changefreq>")
        parts.append(f"    <priority>{entry['priority']}</priority>")
        urls.append("  <url>\n" + "\n".join(parts) + "\n  </url>")
    body = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n"
    )
    return Response(body, media_type="application/xml", headers={"Cache-Control": "public, max-age=300"})
