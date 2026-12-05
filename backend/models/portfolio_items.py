from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Portfolio_items(Base):
    __tablename__ = "portfolio_items"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    problem = Column(String, nullable=True)
    solution = Column(String, nullable=True)
    technologies = Column(String, nullable=True)
    results = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    category = Column(String, nullable=True)
    sort_order = Column(Integer, nullable=True)
    is_active = Column(Boolean, nullable=True)
    # SEO
    slug = Column(String, nullable=True)
    meta_title = Column(String, nullable=True)
    meta_description = Column(String, nullable=True)
    meta_keywords = Column(String, nullable=True)
    og_image = Column(String, nullable=True)
    canonical_url = Column(String, nullable=True)
    noindex = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=True)