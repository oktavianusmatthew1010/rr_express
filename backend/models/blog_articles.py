from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Blog_articles(Base):
    __tablename__ = "blog_articles"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    title = Column(String, nullable=False)
    slug = Column(String, nullable=False)
    excerpt = Column(String, nullable=True)
    content = Column(String, nullable=True)
    category = Column(String, nullable=True)
    tags = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    author = Column(String, nullable=True)
    is_published = Column(Boolean, nullable=True)
    published_at = Column(DateTime(timezone=True), nullable=True)
    # SEO
    meta_title = Column(String, nullable=True)
    meta_description = Column(String, nullable=True)
    meta_keywords = Column(String, nullable=True)
    og_image = Column(String, nullable=True)
    canonical_url = Column(String, nullable=True)
    noindex = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=True)