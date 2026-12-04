from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.agent_service import analyze_finding_with_agents

router = APIRouter(
    prefix="/agents",
    tags=["Agentic AI"]
)


@router.post("/findings/{finding_id}/analyze")
def run_agentic_analysis(
    finding_id: int,
    db: Session = Depends(get_db)
):
    try:
        return analyze_finding_with_agents(
            db=db,
            finding_id=finding_id
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Agentic analysis failed: {str(exc)}"
        )
