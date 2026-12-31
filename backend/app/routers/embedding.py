from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import get_db
from models import Document, DocumentChunk, User
from core.auth import get_current_user
from core.embedding_service import (
    generate_embeddings,
    generate_query_embedding
)
from schemas.embedding import SearchRequest
from core.retrieval_service import retrieve_documents

router = APIRouter(
    prefix="/embeddings",
    tags=["Embeddings"]
)

@router.post("/documents/{document_id}")
def create_embeddings(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()

    if not document:
        raise HTTPException(404, "Document not found")

    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document_id,
        DocumentChunk.embedding.is_(None)
    ).all()

    if not chunks:
        return {"message": "No chunks need embeddings"}

    texts = [chunk.content for chunk in chunks]

    vectors = generate_embeddings(texts)

    for chunk, vector in zip(chunks, vectors):
        chunk.embedding = vector

    db.commit()

    return {
        "message": "Embeddings created",
        "total": len(vectors)
    }

@router.post("/search")
def search_documents(
    data: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    sources = retrieve_documents(
        db=db,
        question=data.question,
        user_id=current_user.id,
        threshold=data.threshold,
        limit=data.limit
    )

    return {
        "total_results": len(sources),
        "sources": sources
    }