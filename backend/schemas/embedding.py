from pydantic import BaseModel

class SearchRequest(BaseModel):
    question: str
    limit: int = 5
    threshold: float = 0.55