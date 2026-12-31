from sqlalchemy.orm import Session

from models import Document, DocumentChunk
from core.embedding_service import generate_query_embedding


def retrieve_documents(
    db: Session,
    question: str,
    user_id: int,
    threshold: float = 0.7,
    limit: int = 5
):

    query_vector = generate_query_embedding(question)

    distance = DocumentChunk.embedding.cosine_distance(
        query_vector
    )

    results = db.query(
        DocumentChunk,
        Document.filename,
        distance.label("distance")
    ).join(
        Document,
        Document.id == DocumentChunk.document_id
    ).filter(
        Document.user_id == user_id,
        DocumentChunk.embedding.is_not(None),
        distance <= 1 - threshold
    ).order_by(
        distance
    ).limit(limit).all()

    sources = []

    for chunk, filename, distance_value in results:
        sources.append({
            "document_id": chunk.document_id,
            "content": chunk.content,
            "similarity": round(1 - distance_value, 4),
            "filename": filename,
            "chunk_index": chunk.chunk_index
        })

    return sources