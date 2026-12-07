
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.scan import Scan
from app.models.finding import Finding
from app.models.user import User
from app.models.project import Project
from app.schemas.finding import FindingResponse
from app.schemas.scan import ScanResponse, ScanStatisticsResponse
from app.services.scan_service import run_project_scan

router = APIRouter(prefix="/scans", tags=["Security Scanning"])


@router.post(
    "/{project_id}",
    response_model=ScanResponse,
    status_code=status.HTTP_201_CREATED
)
def create_scan(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    try:
      return run_project_scan(project, db)
    except Exception as e:
       print(f"SCAN FAILED: {e}")
    import traceback
    traceback.print_exc()
    raise HTTPException(status_code=500, detail=f"Security scan failed: {str(e)}")


@router.get("/", response_model=list[ScanResponse])
def get_scan_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == current_user.id)
        .order_by(Scan.started_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/count")
def get_scan_history_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total = (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == current_user.id)
        .count()
    )

    return {
        "total_scans": total
    }


@router.get("/{scan_id}", response_model=ScanResponse)
def get_scan_details(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scan = (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Scan.id == scan_id, Project.owner_id == current_user.id)
        .first()
    )

    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    return scan


@router.get("/{scan_id}/statistics", response_model=ScanStatisticsResponse)
def get_scan_statistics(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scan = (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Scan.id == scan_id, Project.owner_id == current_user.id)
        .first()
    )

    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    findings = db.query(Finding).filter(
        Finding.scan_id == scan_id
    ).all()

    return {
        "scan_id": scan_id,
        "total_findings": len(findings),
        "critical_findings": sum(f.severity.upper() == "CRITICAL" for f in findings),
        "high_findings": sum(f.severity.upper() == "HIGH" for f in findings),
        "medium_findings": sum(f.severity.upper() == "MEDIUM" for f in findings),
        "low_findings": sum(f.severity.upper() == "LOW" for f in findings),
        "unknown_findings": sum(f.severity.upper() == "UNKNOWN" for f in findings),
        "bandit_findings": sum(f.scanner_source == "bandit" for f in findings),
        "osv_findings": sum(f.scanner_source == "osv" for f in findings),
        "gitleaks_findings": sum(f.scanner_source == "gitleaks" for f in findings)
    }


@router.get("/{scan_id}/findings/count")
def get_findings_count(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scan = (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Scan.id == scan_id, Project.owner_id == current_user.id)
        .first()
    )

    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    total = db.query(Finding).filter(
        Finding.scan_id == scan_id
    ).count()

    return {
        "scan_id": scan_id,
        "total_findings": total
    }


@router.get("/{scan_id}/findings", response_model=list[FindingResponse])
def get_scan_findings(
    scan_id: int,
    severity: str | None = None,
    scanner_source: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scan = (
        db.query(Scan)
        .join(Project, Scan.project_id == Project.id)
        .filter(Scan.id == scan_id, Project.owner_id == current_user.id)
        .first()
    )

    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    query = db.query(Finding).filter(
        Finding.scan_id == scan_id
    )

    if severity:
        severity = severity.upper()

        if severity not in {"HIGH", "MEDIUM", "LOW", "CRITICAL", "UNKNOWN"}:
            raise HTTPException(status_code=400, detail="Invalid severity level")

        query = query.filter(Finding.severity == severity)

    if scanner_source:
        scanner_source = scanner_source.lower()

        if scanner_source not in {"bandit", "osv", "gitleaks"}:
            raise HTTPException(status_code=400, detail="Invalid scanner source")

        query = query.filter(Finding.scanner_source == scanner_source)

    return (
        query.order_by(Finding.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )
