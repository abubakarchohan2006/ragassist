from fastapi import APIRouter, UploadFile, HTTPException, File, Depends
from sqlalchemy.orm import Session
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pathlib import Path
from uuid import uuid4
import pymupdf
from models.document import Document
from models.documentchunk import DocumentChunk
from database.connection import get_db
from core.auth import get_current_user
from models.user import User
from core.embedding_service import generate_embeddings

router = APIRouter(prefix="/file", tags=["file"])

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
MAX_FILE_SIZE = 10 * 1024 * 1024

def clean_text(text: str) -> str:
    text = text.replace("\x00", "")
    text = " ".join(text.split())
    return text.strip()

def create_chunks(text: str) -> list[str]:
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=100,
        separators=["\n\n", "\n", " ", ""]
    )

    return text_splitter.split_text(text)

@router.get("/")
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).order_by(Document.id.desc()).all()

    return [{"id": d.id, "filename": d.filename} for d in documents]

@router.post("/upload")
async def upload_document(
    uploaded_file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if Path(uploaded_file.filename or "").suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=415,
            detail="Only PDF files are allowed"
        )

    if uploaded_file.content_type != "application/pdf":
        raise HTTPException(
            status_code=415,
            detail="Invalid file content type"
        )

    content = await uploaded_file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File too large. Maximum size is 10 MB"
        )

    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4()}.pdf"
    save_path = UPLOAD_DIR / filename

    try:
        # save the pdf 
        save_path.write_bytes(content)

        # extract the text 
        try:
            with pymupdf.open(stream=content, filetype="pdf") as pdf:

                if pdf.is_encrypted:
                    raise HTTPException(
                        status_code=400,
                        detail="Password-protected PDFs are not supported"
                    )

                extracted_text = "\n".join(
                    page.get_text() for page in pdf
                )

        except HTTPException:
            raise

        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Unable to read PDF file"
            )

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in PDF"
            )

        cleaned_text = clean_text(extracted_text)

        chunks = create_chunks(cleaned_text)

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="No text chunks could be generated"
            )

        # store the document and its chunks 
        document = Document(
            filename=uploaded_file.filename,
            file_path=str(save_path),
            file_type="application/pdf",
            user_id=current_user.id
        )

        db.add(document)
        db.flush()

        # embedding to chunks
        vectors = generate_embeddings(chunks)

        for index, chunk in enumerate(chunks):
            db_chunk = DocumentChunk(
                document_id=document.id,
                chunk_index=index,
                content=chunk,
                embedding=vectors[index]
            )

            db.add(db_chunk)

        db.commit()
        db.refresh(document)

        return {
            "message": "Document uploaded and processed successfully",
            "document": {
                "id": document.id,
                "filename": document.filename,
                "file_type": document.file_type,
                "user_id": document.user_id
            },
            "processing": {
                "total_chunks": len(chunks),
                "total_characters": len(cleaned_text)
            }
        }

    except HTTPException:
        db.rollback()
        save_path.unlink(missing_ok=True)
        raise

    except Exception:
        db.rollback()
        save_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document processing failed"
        )

    finally:
        await uploaded_file.close()
