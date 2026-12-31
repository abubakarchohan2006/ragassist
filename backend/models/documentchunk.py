from .base import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, Integer, Text, UniqueConstraint
from pgvector.sqlalchemy import VECTOR
from typing import TYPE_CHECKING, List

if TYPE_CHECKING:
    from .document import Document


class DocumentChunk(Base):
    __tablename__ = "DocumentChunk"
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )
    chunk_index: Mapped[int] = mapped_column(Integer)
    content: Mapped[str] = mapped_column(Text)
    embedding: Mapped[List[float] | None] = mapped_column(
        VECTOR(768),
        nullable=True
    )
    document_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Document.id", ondelete="CASCADE")
    )
    documents: Mapped["Document"] = relationship(
        back_populates="chunk_document"
    )
    __table_args__ = (
        UniqueConstraint(
            "document_id",
            "chunk_index",
            name="unique_document_chunk_index"
        ),
    )
