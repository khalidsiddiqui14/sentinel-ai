from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(
    prefix="/rag",
    tags=["RAG Knowledge Base"]
)

class RAGQuestion(BaseModel):
    question: str = Field(
        min_length=3,
        max_length=2000
    )

@router.post("/ingest")
def ingest_documents():
    try:
        # Lazy import - backend start hone pe 【entity-torch¦canonical_name=torch】 load nahi hoga
        from app.rag.ingestion_service import ingest_knowledge_base

        total_chunks = ingest_knowledge_base()

        return {
            "message": "Knowledge base ingestion completed",
            "total_chunks": total_chunks
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Knowledge ingestion failed: {str(exc)}"
        )

@router.post("/ask")
def ask_security_question(request: RAGQuestion):
    try:
        # Lazy import - sirf jab question pucha jayega tabhi load hoga
        from app.rag.rag_service import generate_rag_answer

        result = generate_rag_answer(request.question)

        return {
            "question": request.question,
            "answer": result["answer"],
            "sources": result["sources"]
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"RAG answer generation failed: {str(exc)}"
        )