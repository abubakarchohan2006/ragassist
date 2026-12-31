from .base import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import  String,  Integer
from typing import List, TYPE_CHECKING

if TYPE_CHECKING:
    from .document import Document
    from .conversation import Conversation
    from .refreshtoken import RefreshToken

class User(Base):
    __tablename__="User"

    id:Mapped[int] = mapped_column(Integer, primary_key=True)
    email:Mapped[str] = mapped_column(String(200), nullable=False, unique=True)
    hash_password:Mapped[str] = mapped_column(String(200), nullable=False)    
    documents:Mapped[List["Document"]] = relationship(
    back_populates="user", cascade="all, delete-orphan"   
    )
    conversations:Mapped[List["Conversation"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    refresh_token:Mapped[List["RefreshToken"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )