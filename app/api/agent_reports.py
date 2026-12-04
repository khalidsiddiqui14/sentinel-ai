from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.finding import Finding

router = APIRouter(
    prefix="/agent-reports",
    tags=["Agent Reports"]
)


@router.get("/findings/{finding_id}")
def get_agent_report(
    finding_id: int,
    db: Session = Depends(get_db)
):
    finding = db.query(Finding).filter(
        Finding.id == finding_id
    ).first()

    if finding is None:
        raise HTTPException(
            status_code=404,
            detail="Finding not found"
        )

    if not finding.agent_final_report:
        raise HTTPException(
            status_code=404,
            detail="Agent report has not been generated yet"
        )

    return {
        "finding_id": finding.id,
        "title": finding.title,
        "severity": finding.severity,
        "analysis": finding.agent_analysis,
        "research": finding.agent_research,
        "verification": finding.agent_verification,
        "final_report": finding.agent_final_report
    }
