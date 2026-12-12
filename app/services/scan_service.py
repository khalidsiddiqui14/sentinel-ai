from datetime import datetime
from pathlib import Path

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


def _extract_path(clone_result):
    """clone_repository tuple ya str, dono return kare to path nikal lo."""
    if isinstance(clone_result, (tuple, list)):
        for item in clone_result:
            if isinstance(item, (str, Path)):
                return str(item)
        raise ValueError(f"No valid path found in clone result: {clone_result!r}")
    return str(clone_result)


def run_project_scan(project: Project, db: Session):
    scan = Scan(
        project_id=project.id,
        scan_type="full",
        status="running"
    )

    db.add(scan)
    db.commit()
    db.refresh(scan)

    clone_result = None
    repository_path = None
    scanner_errors = []

    try:
        # Clone repository
        clone_result = clone_repository(project.repository_url)
        repository_path = _extract_path(clone_result)

        # 1. Python Security Scan - Bandit
        try:
            scan_results = scan_python_code(repository_path)
            save_findings(scan.id, scan_results, db)
        except Exception as e:
            db.rollback()
            scanner_errors.append(f"bandit: {e}")
            print(f"Python scan failed, skipping: {e}")

        # 2. Dependency Vulnerability Scan - OSV
        try:
            osv_results = scan_dependencies(repository_path)
            dependency_findings = parse_osv_results(osv_results)
            save_dependency_findings(scan.id, dependency_findings, db)
        except Exception as e:
            db.rollback()
            scanner_errors.append(f"osv: {e}")
            print(f"Dependency scan failed, skipping: {e}")

        # 3. Secret Detection - Gitleaks
        try:
            secret_results = scan_secrets(repository_path)
            save_secret_findings(scan.id, secret_results, db)
        except Exception as e:
            db.rollback()
            scanner_errors.append(f"gitleaks: {e}")
            print(f"Secret scan failed, skipping: {e}")

        # Teeno fail hue to scan "failed" mark karo, warna "completed"
        if len(scanner_errors) == 3:
            raise RuntimeError("All scanners failed: " + " | ".join(scanner_errors))

        scan.status = "completed"
        scan.completed_at = datetime.now()

        db.commit()
        db.refresh(scan)

        return scan

    except Exception as e:
        print(f"SCAN FAILED: {e}")
        db.rollback()

        failed_scan = db.query(Scan).filter(Scan.id == scan.id).first()

        if failed_scan:
            failed_scan.status = "failed"
            failed_scan.completed_at = datetime.now()
            db.commit()

        raise

    finally:
        if repository_path:
            try:
                cleanup_repository(repository_path)
            except Exception as e:
                print(f"Cleanup failed (ignored): {e}")