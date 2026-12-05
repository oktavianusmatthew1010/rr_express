from sqlalchemy import Column, JSON, String

from core.database import Base


class PublicContent(Base):
    __tablename__ = "public_content"

    section = Column(String(32), primary_key=True)
    content = Column(JSON, nullable=False)
