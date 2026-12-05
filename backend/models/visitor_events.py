from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String, Text, func


class Visitor_events(Base):
    __tablename__ = "visitor_events"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    event_type = Column(String(32), index=True, nullable=False)
    session_id = Column(String(96), index=True, nullable=False)
    visitor_id = Column(String(96), index=True, nullable=True)
    page_path = Column(String(512), index=True, nullable=False)
    page_title = Column(String(255), nullable=True)
    referrer = Column(String(1024), nullable=True)
    region = Column(String(160), index=True, nullable=True)
    country = Column(String(80), index=True, nullable=True)
    city = Column(String(120), nullable=True)
    target_tag = Column(String(32), nullable=True)
    target_text = Column(String(255), nullable=True)
    target_href = Column(String(1024), nullable=True)
    user_agent = Column(Text, nullable=True)
    ip_hash = Column(String(64), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True, nullable=False)
