
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.project import Project
from app.models.scan import Scan
from app.models.finding import Finding

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).all()

    project_ids = [project.id for project in projects]

    scans = db.query(Scan).filter(
        Scan.project_id.in_(project_ids)
    ).all() if project_ids else []

    scan_ids = [scan.id for scan in scans]

    findings = db.query(Finding).filter(
        Finding.scan_id.in_(scan_ids)
    ).all() if scan_ids else []

    return {
    "total_projects": len(projects),
    "total_scans": len(scans),
    "completed_scans": sum(s.status == "completed" for s in scans),
    "failed_scans": sum(s.status == "failed" for s in scans),
    "total_findings": len(findings),
    "bandit_findings": sum(f.scanner_source == "bandit" for f in findings),
    "osv_findings": sum(f.scanner_source == "osv" for f in findings),
    "gitleaks_findings": sum(f.scanner_source == "gitleaks" for f in findings),
    "critical_severity": sum(f.severity.upper() == "CRITICAL" for f in findings),
    "high_severity": sum(f.severity.upper() == "HIGH" for f in findings),
    "medium_severity": sum(f.severity.upper() == "MEDIUM" for f in findings),
    "low_severity": sum(f.severity.upper() == "LOW" for f in findings),
    "unknown_severity": sum(f.severity.upper() == "UNKNOWN" for f in findings)
}
