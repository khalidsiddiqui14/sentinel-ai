from datetime import datetime
from sqlalchemy.orm import Session

from app.models.scan import Scan
from app.models.project import Project

from app.services.repository import (
    clone_repository,
    cleanup_repository
)

from app.services.scanner import scan_python_code

from app.services.finding_service import (
    save_findings,
    save_dependency_findings,
    save_secret_findings
)

from app.services.dependency_scanner import scan_dependencies
from app.services.dependency_parser import parse_osv_results
from app.services.secret_scanner import scan_secrets


def run_project_scan(project: Project, db: Session):
    scan = Scan(
        project_id=project.id,
        scan_type="full",
        status="running"
    )

    db.add(scan)
    db.commit()
    db.refresh(scan)

    repository_path = None

    try:
        # Clone repository
        repository_path = clone_repository(project.repository_url)

        # 1. Python Security Scan - Bandit
        scan_results = scan_python_code(repository_path)
        save_findings(scan.id, scan_results, db)

        # 2. Dependency Vulnerability Scan - OSV
        osv_results = scan_dependencies(repository_path)
        dependency_findings = parse_osv_results(osv_results)
        save_dependency_findings(
            scan.id,
            dependency_findings,
            db
        )

        # 3. Secret Detection - Gitleaks
        secret_results = scan_secrets(repository_path)
        save_secret_findings(
            scan.id,
            secret_results,
            db
        )

        # Mark scan as completed
        scan.status = "completed"
        scan.completed_at = datetime.now()

        db.commit()
        db.refresh(scan)

        return scan

    except Exception:
        db.rollback()

        failed_scan = db.query(Scan).filter(
            Scan.id == scan.id
        ).first()

        if failed_scan:
            failed_scan.status = "failed"
            failed_scan.completed_at = datetime.now()
            db.commit()

        raise

    finally:
        # Always clean up cloned repository
        if repository_path:
            cleanup_repository(repository_path)
