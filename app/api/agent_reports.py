from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.finding import Finding
from app.models.project import Project
from app.models.scan import Scan
from app.models.user import User

router = APIRouter(prefix="/agent-reports", tags=["Agent Reports"])


def _owned_findings(db: Session, user: User):
    """Sirf us user ke findings (Finding -> Scan -> Project.owner_id)."""
    return (
        db.query(Finding)
        .join(Scan, Finding.scan_id == Scan.id)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == user.id)
    )


@router.get("/")
def list_my_agent_reports(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Un findings ki list jin par agent report ban chuki hai."""
    rows = (
        _owned_findings(db, current_user)
        .filter(Finding.agent_final_report.isnot(None))
        .order_by(Finding.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [
        {
            "id": f.id,
            "finding_id": f.id,
            "scan_id": f.scan_id,
            "title": f.title,
            "severity": f.severity,
            "agent_type": "final",
            "status": "completed",
            "summary": (f.agent_final_report or "")[:300],
            "report": f.agent_final_report,
            "final_report": f.agent_final_report,
        }
        for f in rows
    ]


@router.get("/findings/{finding_id}")
def get_agent_report(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Dusre user ka finding "not found" dikhega
    finding = _owned_findings(db, current_user).filter(Finding.id == finding_id).first()

    if finding is None:
        raise HTTPException(status_code=404, detail="Finding not found")

    if not finding.agent_final_report:
        raise HTTPException(status_code=404, detail="Agent report has not been generated yet")

    return {
        "finding_id": finding.id,
        "title": finding.title,
        "severity": finding.severity,
        "analysis": finding.agent_analysis,
        "research": finding.agent_research,
        "verification": finding.agent_verification,
        "final_report": finding.agent_final_report,
    }