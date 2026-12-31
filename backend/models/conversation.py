from .base import Base
from sqlalchemy.orm import Mapped,  mapped_column, relationship
from sqlalchemy import ForeignKey, Integer, String, DateTime
from typing import List, TYPE_CHECKING
from datetime import datetime, timezone

if TYPE_CHECKING:
    from .user import User
    from .message import Message 

class Conversation(Base):
    __tablename__ = "Conversation"
    id:Mapped[int] = mapped_column(Integer, primary_key=True)
    title:Mapped[str] = mapped_column(String(200))
    user_id:Mapped[int] = mapped_column(ForeignKey("User.id"))
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True),default=lambda:datetime.now(timezone.utc))
    messages:Mapped[List["Message"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"      
        )
    user:Mapped["User"] = relationship(
            back_populates="conversations"   
            )
