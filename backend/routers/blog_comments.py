import logging
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from typing import Deque, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from models.blog_articles import Blog_articles
from models.blog_comments import Blog_comments

# Set up logging
logger = logging.getLogger(__name__)

# Public endpoints used by the blog article page (only approved comments, no emails)
router = APIRouter(prefix="/api/v1/blog_comments", tags=["blog_comments"])
# Admin moderation endpoints, same shape as the other entity routes
admin_router = APIRouter(prefix="/api/v1/entities/blog_comments", tags=["blog_comments"])

# Basic per-IP throttle for public submissions: RATE_LIMIT comments per RATE_WINDOW seconds
RATE_LIMIT = 5
RATE_WINDOW = 600
_recent_submissions: Dict[str, Deque[float]] = defaultdict(deque)


# ---------- Pydantic Schemas ----------
class PublicCommentCreate(BaseModel):
    article_id: int
    parent_id: Optional[int] = None
    author_name: str = Field(..., min_length=1, max_length=80)
    author_email: Optional[str] = Field(None, max_length=160)
    content: str = Field(..., min_length=1, max_length=3000)
    # Honeypot: hidden in the UI, so real visitors leave it empty
    website: Optional[str] = None


class PublicCommentResponse(BaseModel):
    id: int
    article_id: int
    parent_id: Optional[int] = None
    author_name: str
    content: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PublicCommentListResponse(BaseModel):
    items: List[PublicCommentResponse]
    total: int


class Blog_commentsResponse(BaseModel):
    id: int
    article_id: int
    parent_id: Optional[int] = None
    author_name: str
    author_email: Optional[str] = None
    content: str
    is_approved: Optional[bool] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Blog_commentsListResponse(BaseModel):
    items: List[Blog_commentsResponse]
    total: int
    skip: int
    limit: int


class Blog_commentsUpdateData(BaseModel):
    author_name: Optional[str] = None
    content: Optional[str] = None
    is_approved: Optional[bool] = None


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _check_rate_limit(ip: str) -> None:
    now = time.monotonic()
    history = _recent_submissions[ip]
    while history and now - history[0] > RATE_WINDOW:
        history.popleft()
    if len(history) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many comments, please try again later")
    history.append(now)


# ---------- Public Routes ----------
@router.get("", response_model=PublicCommentListResponse)
async def list_public_comments(
    article_id: int = Query(..., description="Blog article ID"),
    db: AsyncSession = Depends(get_db),
):
    """List approved comments for an article, oldest first"""
    try:
        result = await db.execute(
            select(Blog_comments)
            .where(Blog_comments.article_id == article_id, Blog_comments.is_approved.is_(True))
            .order_by(Blog_comments.created_at.asc(), Blog_comments.id.asc())
            .limit(500)
        )
        items = result.scalars().all()
        return {"items": items, "total": len(items)}
    except Exception as e:
        logger.error(f"Error listing comments for article {article_id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to load comments")


@router.post("", status_code=201)
async def submit_comment(
    data: PublicCommentCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Submit a comment. It stays hidden until an admin approves it."""
    if data.website:
        # Bot filled the honeypot: pretend success without storing anything
        logger.info("Dropped blog comment that filled the honeypot field")
        return {"message": "Comment submitted and awaiting moderation"}

    author_name = data.author_name.strip()
    content = data.content.strip()
    if not author_name or not content:
        raise HTTPException(status_code=400, detail="Name and comment are required")

    _check_rate_limit(_client_ip(request))

    article = await db.get(Blog_articles, data.article_id)
    if not article or article.is_published is False:
        raise HTTPException(status_code=404, detail="Article not found")

    if data.parent_id is not None:
        parent = await db.get(Blog_comments, data.parent_id)
        if not parent or parent.article_id != data.article_id:
            raise HTTPException(status_code=400, detail="Invalid parent comment")

    try:
        comment = Blog_comments(
            article_id=data.article_id,
            parent_id=data.parent_id,
            author_name=author_name,
            author_email=(data.author_email or "").strip() or None,
            content=content,
            is_approved=False,
            created_at=datetime.now(timezone.utc),
        )
        db.add(comment)
        await db.commit()
        logger.info(f"Blog comment {comment.id} submitted for article {data.article_id}")
        return {"message": "Comment submitted and awaiting moderation"}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error creating blog comment: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to submit comment")


# ---------- Admin Routes ----------
@admin_router.get("", response_model=Blog_commentsListResponse)
async def query_blog_comments(
    status: Optional[str] = Query(None, description="'pending', 'approved' or omit for all"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=2000),
    db: AsyncSession = Depends(get_db),
):
    """List all comments for moderation, newest first"""
    query = select(Blog_comments)
    count_query = select(func.count(Blog_comments.id))
    if status == "approved":
        condition = Blog_comments.is_approved.is_(True)
    elif status == "pending":
        condition = Blog_comments.is_approved.isnot(True)
    else:
        condition = None
    if condition is not None:
        query = query.where(condition)
        count_query = count_query.where(condition)

    total = (await db.execute(count_query)).scalar()
    result = await db.execute(query.order_by(Blog_comments.id.desc()).offset(skip).limit(limit))
    return {"items": result.scalars().all(), "total": total, "skip": skip, "limit": limit}


@admin_router.put("/{id}", response_model=Blog_commentsResponse)
async def update_blog_comment(
    id: int,
    data: Blog_commentsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Approve/unapprove or edit a comment"""
    comment = await db.get(Blog_comments, id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    try:
        for key, value in data.model_dump(exclude_none=True).items():
            setattr(comment, key, value)
        await db.commit()
        await db.refresh(comment)
        return comment
    except Exception as e:
        await db.rollback()
        logger.error(f"Error updating blog comment {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to update comment")


@admin_router.delete("/{id}")
async def delete_blog_comment(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a comment and its replies"""
    comment = await db.get(Blog_comments, id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    try:
        replies = await db.execute(select(Blog_comments).where(Blog_comments.parent_id == id))
        for reply in replies.scalars().all():
            await db.delete(reply)
        await db.delete(comment)
        await db.commit()
        return {"message": "Comment deleted successfully", "id": id}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error deleting blog comment {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to delete comment")
