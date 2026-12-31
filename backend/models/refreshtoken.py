from .base import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, Integer, String,Boolean, DateTime
from datetime import datetime,timezone, timedelta
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .user import User

class RefreshToken(Base):
    __tablename__ = "RefreshToken"

    id:Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id:Mapped[int] = mapped_column(Integer, ForeignKey("User.id"))
    token_hash:Mapped[str] = mapped_column(String, nullable = False, index=True, unique=True)
    expires_at:Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda:datetime.now(timezone.utc)+timedelta(days=7))
    revoked:Mapped[bool] = mapped_column(Boolean, default=False)	 
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda:datetime.now(timezone.utc))
    user:Mapped["User"] = relationship(
        back_populates="refresh_token"
    )