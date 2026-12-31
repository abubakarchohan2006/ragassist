from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import get_db
from models import Conversation, User
from core.auth import get_current_user
from core.rag_service import process_chat

from schemas.llm import ChatRequest, ChatResponse


router = APIRouter(
    prefix="/llm",
    tags=["LLM"]
)


@router.post("/chat", response_model=ChatResponse)
def chat(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Verify conversation ownership
    conversation = db.query(Conversation).filter(
        Conversation.id == data.conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    try:
        result = process_chat(
            db=db,
            conversation_id=conversation.id,
            user_id=current_user.id,
            question=data.question
        )

        return result

    except Exception:
        db.rollback()
        raise