from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Hero_slides(Base):
    __tablename__ = "hero_slides"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    badge = Column(String, nullable=True)
    title = Column(String, nullable=False)
    # Part of the headline shown with the gradient, after `title`
    highlight = Column(String, nullable=True)
    subtitle = Column(String, nullable=True)
    # One checkmark bullet per line
    bullets = Column(String, nullable=True)
    cta_label = Column(String, nullable=True)
    cta_url = Column(String, nullable=True)
    cta2_label = Column(String, nullable=True)
    cta2_url = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    sort_order = Column(Integer, nullable=True)
    is_active = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=True)
