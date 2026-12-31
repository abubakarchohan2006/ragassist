from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    conversation_id: int
    question: str = Field(
        min_length=1,
        max_length=5000
    )


class SourceResponse(BaseModel):
    document_id: int
    filename: str
    chunk_index: int
    content: str
    similarity: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceResponse]