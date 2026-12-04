
from sqlalchemy.orm import Session

from app.models.finding import Finding


def save_findings(scan_id: int, scan_results: dict, db: Session):
    findings = []

    for item in scan_results.get("results", []):
        finding = Finding(
            scan_id=scan_id,
            title=item.get("test_name", "Security issue"),
            severity=item.get("issue_severity", "LOW"),
            scanner_source="bandit",
            description=item.get("issue_text", ""),
            file_path=item.get("filename"),
            line_number=item.get("line_number"),
            recommendation=item.get("more_info", "")
        )

        findings.append(finding)

    db.add_all(findings)
    db.commit()

    return findings


def save_dependency_findings(scan_id: int, dependency_results: list[dict], db: Session):
    findings = []

    for item in dependency_results:
        severity = item.get("severity", "UNKNOWN").upper()

        if severity == "MODERATE":
            severity = "MEDIUM"

        fixed_versions = item.get("fixed_versions", [])
        recommendation = (
            f"Upgrade to a fixed version: {', '.join(fixed_versions)}"
            if fixed_versions else "Check the advisory for a remediation."
        )

        description = (
            f"{item.get('description', '')}\n"
            f"Package: {item.get('package_name')}\n"
            f"Installed version: {item.get('package_version')}\n"
            f"Vulnerability ID: {item.get('vulnerability_id')}"
        )

        findings.append(Finding(
            scan_id=scan_id,
            title=item.get("title", "Dependency vulnerability"),
            severity=severity,
            scanner_source="osv",
            description=description,
            file_path=item.get("file_path"),
            line_number=None,
            recommendation=recommendation
        ))

    db.add_all(findings)
    db.commit()

    return findings


def save_secret_findings(scan_id: int, secret_results: list[dict], db: Session):
    findings = []

    for item in secret_results:
        findings.append(Finding(
            scan_id=scan_id,
            title=f"Exposed Secret: {item.get('RuleID', 'Unknown Rule')}",
            severity="HIGH",
            scanner_source="gitleaks",
            description=(
                f"Secret detected: {item.get('Description', 'Unknown secret')}\n"
                f"File: {item.get('File', 'Unknown')}\n"
                f"Rule ID: {item.get('RuleID', 'Unknown')}"
            ),
            file_path=item.get("File"),
            line_number=item.get("StartLine"),
            recommendation="Remove the exposed secret, rotate the credential, and use environment variables or a secret manager."
        ))

    db.add_all(findings)
    db.commit()

    return findings
