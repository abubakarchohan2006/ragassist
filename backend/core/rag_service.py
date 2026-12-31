from sqlalchemy.orm import Session

from models import Message
from core.retrieval_service import retrieve_documents
from core.llm_service import generate_answer


def process_chat(
    db: Session,
    conversation_id: int,
    user_id: int,
    question: str
):
    # 1. Retrieve relevant document chunks
    sources = retrieve_documents(
        db=db,
        question=question,
        user_id=user_id,
        threshold=0.7,
        limit=5
    )

    # 2. Prepare context
    if sources:
        context = "\n\n".join(
            [
                f"""
                Document: {source['filename']}
                Chunk: {source['chunk_index']}
                Content: {source['content']}
                """
                for source in sources
            ]
        )

        # 3. Generate answer
        answer = generate_answer(
            question=question,
            context=context
        )

    else:
        answer = (
            "I couldn't find relevant information "
            "in your uploaded documents to answer "
            "this question."
        )

    user_message = Message(
        content=question,
        role="user",
        conversation_id=conversation_id
    )

    assistant_message = Message(
        content=answer,
        role="assistant",
        conversation_id=conversation_id
    )

    db.add_all([user_message, assistant_message])

    # 6. Save both messages
    db.commit()

    return {
        "answer": answer,
        "sources": sources
    }