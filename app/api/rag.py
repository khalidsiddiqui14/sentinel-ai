from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.core.database import get_db
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/rag", tags=["RAG Knowledge Base"])


class RAGQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=2000)


@router.post("/ingest")
def ingest_documents(admin: User = Depends(require_admin)):
    """Sirf admin: knowledge base dobara banata hai."""
    try:
        # Lazy import: backend start hone par torch load nahi hoga
        from app.rag.ingestion_service import ingest_knowledge_base

        total_chunks = ingest_knowledge_base()
        return {
            "message": "Knowledge base ingestion completed",
            "total_chunks": total_chunks,
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"Knowledge ingestion failed: {exc}"
        )


@router.post("/ask")
def ask_security_question(
    request: RAGQuestion,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Login wala user sawal puchta hai; jawab mein uske apne findings bhi use hote hain."""
    try:
        from app.rag.rag_service import generate_rag_answer

        result = generate_rag_answer(request.question, db=db, user=current_user)
        return {
            "question": request.question,
            "answer": result["answer"],
            "sources": result["sources"],
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"RAG answer generation failed: {exc}")