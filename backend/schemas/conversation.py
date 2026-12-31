from pydantic import BaseModel, ConfigDict
from typing import List
from .message import MessageResponse 
from datetime import datetime 

class create_conversation(BaseModel):
    title:str


class conversationRepsonse(BaseModel):
    id: int
    title: str
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)