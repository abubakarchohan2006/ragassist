from .base import Base
from sqlalchemy.orm import Mapped,  mapped_column, relationship
from sqlalchemy import ForeignKey, Integer, String, Text, DateTime, CheckConstraint
from datetime import datetime, timezone
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .conversation import Conversation

class Message(Base):
    __tablename__ = "Message"
    id:Mapped[int] = mapped_column(Integer, primary_key=True)
    content:Mapped[str] = mapped_column(Text)
    role:Mapped[str] = mapped_column(String(10))
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True),default=lambda:datetime.now(timezone.utc))
    conversation_id:Mapped[int] = mapped_column(ForeignKey("Conversation.id"))
    conversation:Mapped["Conversation"] = relationship(
        back_populates="messages"   
        )

    __table_args__ = (
        CheckConstraint("role IN ('user','assistant')"),
    )