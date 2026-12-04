from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.project import Project
from app.models.scan import Scan
from app.models.finding import Finding

from app.schemas.finding import FindingResponse


router = APIRouter(
    prefix="/findings",
    tags=["Security Findings"]
)


def get_user_findings_query(db: Session, current_user: User):
    return (
        db.query(Finding)
        .join(Scan, Finding.scan_id == Scan.id)
        .join(Project, Scan.project_id == Project.id)
        .filter(Project.owner_id == current_user.id)
    )


def apply_finding_filters(query, severity=None, scanner_source=None):
    if severity:
        severity = severity.upper()

        allowed_severities = {
            "CRITICAL",
            "HIGH",
            "MEDIUM",
            "LOW",
            "UNKNOWN"
        }

        if severity not in allowed_severities:
            raise HTTPException(
                status_code=400,
                detail="Invalid severity level"
            )

        query = query.filter(Finding.severity == severity)

    if scanner_source:
        scanner_source = scanner_source.lower()

        allowed_sources = {
            "bandit",
            "osv",
            "gitleaks"
        }

        if scanner_source not in allowed_sources:
            raise HTTPException(
                status_code=400,
                detail="Invalid scanner source"
            )

        query = query.filter(
            Finding.scanner_source == scanner_source
        )

    return query


@router.get("/", response_model=list[FindingResponse])
def get_findings(
    severity: str | None = None,
    scanner_source: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_findings_query(db, current_user)

    query = apply_finding_filters(
        query,
        severity,
        scanner_source
    )

    return (
        query
        .order_by(Finding.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/count")
def get_findings_count(
    severity: str | None = None,
    scanner_source: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_findings_query(db, current_user)

    query = apply_finding_filters(
        query,
        severity,
        scanner_source
    )

    return {
        "total_findings": query.count()
    }


@router.get("/{finding_id}", response_model=FindingResponse)
def get_finding_details(
    finding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    finding = (
        get_user_findings_query(db, current_user)
        .filter(Finding.id == finding_id)
        .first()
    )

    if not finding:
        raise HTTPException(
            status_code=404,
            detail="Finding not found"
        )

    return finding
