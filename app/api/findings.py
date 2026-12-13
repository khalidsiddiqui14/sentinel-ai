from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.project import Project
from app.models.scan import Scan
from app.models.finding import Finding

from app.schemas.finding import FindingResponse


router = APIRouter(prefix="/findings", tags=["Security Findings"])

ALLOWED_SEVERITIES = {"CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"}
ALLOWED_SOURCES = {"bandit", "osv", "gitleaks"}


def get_user_findings_query(db: Session, current_user: User):
    return (
        db.query(Finding)
        .join(Scan, Finding.scan_id == Scan.id)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == current_user.id)
    )


def apply_finding_filters(
    query,
    severity=None,
    scanner_source=None,
    scan_id=None,
    project_id=None,
    search=None,
):
    if severity:
        severity = severity.upper()
        if severity not in ALLOWED_SEVERITIES:
            raise HTTPException(status_code=400, detail="Invalid severity level")
        query = query.filter(Finding.severity == severity)

    if scanner_source:
        scanner_source = scanner_source.lower()
        if scanner_source not in ALLOWED_SOURCES:
            raise HTTPException(status_code=400, detail="Invalid scanner source")
        query = query.filter(Finding.scanner_source == scanner_source)

    if scan_id is not None:
        query = query.filter(Finding.scan_id == scan_id)

    if project_id is not None:
        query = query.filter(Scan.project_id == project_id)

    if search and search.strip():
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Finding.title.ilike(like),
                Finding.description.ilike(like),
                Finding.file_path.ilike(like),
            )
        )

    return query


@router.get("/", response_model=list[FindingResponse])
def get_findings(
    severity: str | None = None,
    scanner_source: str | None = None,
    scan_id: int | None = None,
    project_id: int | None = None,
    search: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = apply_finding_filters(
        get_user_findings_query(db, current_user),
        severity, scanner_source, scan_id, project_id, search,
    )
    return query.order_by(Finding.id.desc()).offset(skip).limit(limit).all()


@router.get("/count")
def get_findings_count(
    severity: str | None = None,
    scanner_source: str | None = None,
    scan_id: int | None = None,
    project_id: int | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = apply_finding_filters(
        get_user_findings_query(db, current_user),
        severity, scanner_source, scan_id, project_id, search,
    )
    return {"total_findings": query.count()}


@router.get("/stats")
def get_findings_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Poore data ka severity-wise count (sirf current page ka nahi)."""
    rows = (
        get_user_findings_query(db, current_user)
        .with_entities(func.upper(Finding.severity), func.count(Finding.id))
        .group_by(func.upper(Finding.severity))
        .all()
    )
    counts = {sev: n for sev, n in rows}
    return {
        "total": sum(counts.values()),
        "critical": counts.get("CRITICAL", 0),
        "high": counts.get("HIGH", 0),
        "medium": counts.get("MEDIUM", 0),
        "low": counts.get("LOW", 0),
        "unknown": counts.get("UNKNOWN", 0),
    }


@router.get("/{finding_id}", response_model=FindingResponse)
def get_finding_details(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    finding = (
        get_user_findings_query(db, current_user)
        .filter(Finding.id == finding_id)
        .first()
    )
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")
    return finding