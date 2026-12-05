from core.database import Base
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from datetime import datetime


class AboutUs(Base):
    __tablename__ = "about_us"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    section_key = Column(String, nullable=False, unique=True)  # e.g., 'hero', 'mission', 'vision', 'values', 'expertise', 'milestones'
    title = Column(String, nullable=True)
    content = Column(Text, nullable=True)
    data = Column(JSON, nullable=True)  # For structured data like arrays
    image_url = Column(String, nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=True)