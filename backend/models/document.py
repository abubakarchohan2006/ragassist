from .base import Base
from sqlalchemy.orm import Mapped,  mapped_column, relationship
from sqlalchemy import ForeignKey, Integer, String, DateTime
from datetime import datetime, timezone
from typing import TYPE_CHECKING, List

if TYPE_CHECKING:
    from .user import User
    from .documentchunk import DocumentChunk

class Document(Base):
    __tablename__ = "Document"
    id:Mapped[int] = mapped_column(Integer, primary_key=True)
    filename:Mapped[str] = mapped_column(String(200))
    file_path:Mapped[str] = mapped_column(String(200))
    file_type:Mapped[str] = mapped_column(String(200))
    user_id:Mapped[int] = mapped_column(ForeignKey("User.id"))
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True),default=lambda:datetime.now(timezone.utc))
    user:Mapped["User"] = relationship(
        back_populates = "documents"
    )
    chunk_document:Mapped[List["DocumentChunk"]] = relationship(
            back_populates = "documents", cascade="all, delete-orphan"
        )
