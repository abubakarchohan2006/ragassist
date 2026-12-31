from pydantic import BaseModel, ConfigDict
from datetime import datetime

class MessageResponse(BaseModel):
    id: int
    content: str
    role: str
    created_at: datetime
    conversation_id: int

    model_config = ConfigDict(from_attributes=True)