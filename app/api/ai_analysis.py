from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.finding import Finding
from app.models.project import Project
from app.models.scan import Scan
from app.models.user import User
from app.services.ai_analysis_service import analyze_and_save_finding

router = APIRouter(prefix="/ai", tags=["AI Analysis"])


def _owned_findings(db: Session, user: User):
    """Sirf us user ke findings (Finding -> Scan -> Project.owner_id)."""
    return (
        db.query(Finding)
        .join(Scan, Finding.scan_id == Scan.id)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == user.id)
    )


@router.get("/analyses")
def list_my_analyses(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Un findings ki list jin par AI analysis ho chuka hai."""
    rows = (
        _owned_findings(db, current_user)
        .filter(Finding.ai_explanation.isnot(None))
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
            "summary": f.ai_explanation,
            "analysis": f.ai_explanation,
            "impact": f.ai_impact,
            "recommendation": f.ai_recommendation,
        }
        for f in rows
    ]


@router.post("/findings/{finding_id}/analyze")
def analyze_security_finding(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Pehle ownership check: dusre ka finding "not found" dikhega
    owned = _owned_findings(db, current_user).filter(Finding.id == finding_id).first()
    if not owned:
        raise HTTPException(status_code=404, detail="Finding not found")

    try:
        finding = analyze_and_save_finding(db, finding_id)
        return {
            "message": "AI analysis completed successfully",
            "finding_id": finding.id,
            "title": finding.title,
            "severity": finding.severity,
            "ai_explanation": finding.ai_explanation,
            "ai_impact": finding.ai_impact,
            "ai_recommendation": finding.ai_recommendation,
        }
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {exc}")