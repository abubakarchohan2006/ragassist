from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from typing import List

from database.connection import get_db
from schemas import create_conversation, UserResponse, conversationRepsonse, MessageResponse
from core.auth import get_current_user
from models import Conversation

router = APIRouter(prefix="/conversation", tags=["conversations"])


# Create a new conversation
@router.post("/", response_model=conversationRepsonse)
def create_conversation_route(
    data: create_conversation,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_conversation = Conversation(
        title=data.title,
        user_id=user.id
    )

    try:
        db.add(new_conversation)
        db.commit()
        db.refresh(new_conversation)
        return new_conversation

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create conversation"
        )


# Get all conversations of the logged-in user
@router.get("/", response_model=List[conversationRepsonse])
def get_conversations(
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        conversations = db.query(Conversation).filter_by(
            user_id=user.id
        ).all()

        return conversations

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve conversations"
        )


# Get messages of a specific conversation
@router.get("/{conversation_id}/messages", response_model=List[MessageResponse])
def get_specific_conversation(
    conversation_id: int,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conversation = db.query(Conversation).filter_by(
        id=conversation_id,
        user_id=user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return conversation.messages


# Delete a specific conversation
@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def del_conversation(
    conversation_id: int,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conversation = db.query(Conversation).filter_by(
        id=conversation_id,
        user_id=user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    try:
        db.delete(conversation)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete conversation"
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
