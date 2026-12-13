from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models.finding import Finding
from app.models.project import Project
from app.models.scan import Scan
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def _summary(db: Session, user: User | None):
    """user=None matlab sabka (sirf admin route se)."""
    projects_q = db.query(Project.id)
    if user is not None:
        projects_q = projects_q.filter(Project.owner_id == user.id)
    project_ids = projects_q.subquery()

    scans_q = db.query(Scan).filter(Scan.project_id.in_(db.query(project_ids.c.id)))
    scan_status = dict(
        scans_q.with_entities(Scan.status, func.count(Scan.id)).group_by(Scan.status).all()
    )
    scan_ids = scans_q.with_entities(Scan.id).subquery()

    findings_q = db.query(Finding).filter(Finding.scan_id.in_(db.query(scan_ids.c.id)))
    by_sev = dict(
        findings_q.with_entities(func.upper(Finding.severity), func.count(Finding.id))
        .group_by(func.upper(Finding.severity)).all()
    )
    by_src = dict(
        findings_q.with_entities(Finding.scanner_source, func.count(Finding.id))
        .group_by(Finding.scanner_source).all()
    )

    return {
        "total_projects": db.query(project_ids).count(),
        "total_scans": sum(scan_status.values()),
        "completed_scans": scan_status.get("completed", 0),
        "failed_scans": scan_status.get("failed", 0),
        "total_findings": sum(by_sev.values()),
        "bandit_findings": by_src.get("bandit", 0),
        "osv_findings": by_src.get("osv", 0),
        "gitleaks_findings": by_src.get("gitleaks", 0),
        "critical_severity": by_sev.get("CRITICAL", 0),
        "high_severity": by_sev.get("HIGH", 0),
        "medium_severity": by_sev.get("MEDIUM", 0),
        "low_severity": by_sev.get("LOW", 0),
        "unknown_severity": by_sev.get("UNKNOWN", 0),
    }


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _summary(db, current_user)


@router.get("/admin-summary")
def get_admin_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Sirf admin: poore platform ka data."""
    data = _summary(db, None)
    data.update({
        "total_users": db.query(func.count(User.id)).scalar() or 0,
        "active_users": db.query(func.count(User.id)).filter(User.is_active == 1).scalar() or 0,
        "blocked_users": db.query(func.count(User.id)).filter(User.is_active == 0).scalar() or 0,
        "admin_users": db.query(func.count(User.id)).filter(User.role == "admin").scalar() or 0,
    })
    return data
    