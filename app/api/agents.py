from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.finding import Finding
from app.models.project import Project
from app.models.scan import Scan
from app.models.user import User
from app.services.agent_service import analyze_finding_with_agents

router = APIRouter(prefix="/agents", tags=["Agentic AI"])


@router.post("/findings/{finding_id}/analyze")
def run_agentic_analysis(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Ownership check: dusre ka finding "not found" dikhega
    owned = (
        db.query(Finding.id)
        .join(Scan, Finding.scan_id == Scan.id)
        .join(Project, Scan.project_id == Project.id)
        .filter(Finding.id == finding_id, Project.owner_id == current_user.id)
        .first()
    )
    if not owned:
        raise HTTPException(status_code=404, detail="Finding not found")

    try:
        return analyze_finding_with_agents(db=db, finding_id=finding_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agentic analysis failed: {exc}")