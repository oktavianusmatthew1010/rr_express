from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Blog_comments(Base):
    __tablename__ = "blog_comments"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    article_id = Column(Integer, index=True, nullable=False)
    parent_id = Column(Integer, nullable=True)
    author_name = Column(String, nullable=False)
    author_email = Column(String, nullable=True)
    content = Column(String, nullable=False)
    is_approved = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)
