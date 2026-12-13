import re

from sqlalchemy.orm import Session

from app.models.finding import Finding

ALLOWED_SEVERITIES = {"CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"}
TEMP_PREFIX = re.compile(r"^.*?sentinelai_[^/\\]+[/\\]")


def _clip(value, limit):
    if value is None:
        return None
    value = str(value)
    return value if len(value) <= limit else value[: limit - 3] + "..."


def _rel_path(path):
    """/tmp/sentinelai_xxx/app/a.py -> app/a.py"""
    if not path:
        return None
    return _clip(TEMP_PREFIX.sub("", str(path)), 500)


def _severity(value):
    value = str(value or "UNKNOWN").upper()
    if value == "MODERATE":
        value = "MEDIUM"
    return value if value in ALLOWED_SEVERITIES else "UNKNOWN"


def save_findings(scan_id: int, scan_results: dict, db: Session):
    findings = []

    for item in scan_results.get("results", []):
        test_name = item.get("test_name", "Security issue")
        test_id = item.get("test_id")
        title = f"{test_name} ({test_id})" if test_id else test_name

        cwe = (item.get("issue_cwe") or {}).get("id")
        parts = [item.get("issue_text", "")]
        if cwe:
            parts.append(f"CWE-{cwe}")
        if item.get("issue_confidence"):
            parts.append(f"Confidence: {item['issue_confidence']}")
        description = "\n".join(p for p in parts if p)

        more_info = item.get("more_info", "")
        recommendation = (
            f"Review and fix the flagged code. Details: {more_info}"
            if more_info
            else "Review and fix the flagged code."
        )

        findings.append(Finding(
            scan_id=scan_id,
            title=_clip(title, 255),
            severity=_severity(item.get("issue_severity", "LOW")),
            scanner_source="bandit",
            description=description,
            file_path=_rel_path(item.get("filename")),
            line_number=item.get("line_number"),
            code_snippet=_clip(item.get("code"), 1500),
            recommendation=recommendation,
        ))

    db.add_all(findings)
    db.commit()
    return findings


def save_dependency_findings(scan_id: int, dependency_results: list[dict], db: Session):
    findings = []

    for item in dependency_results:
        fixed_versions = item.get("fixed_versions", []) or []
        recommendation = (
            f"Upgrade to a fixed version: {', '.join(fixed_versions)}"
            if fixed_versions
            else "Check the advisory for a remediation."
        )

        description = (
            f"{item.get('description', '')}\n"
            f"Package: {item.get('package_name')}\n"
            f"Installed version: {item.get('package_version')}\n"
            f"Vulnerability ID: {item.get('vulnerability_id')}"
        )

        findings.append(Finding(
            scan_id=scan_id,
            title=_clip(item.get("title", "Dependency vulnerability"), 255),
            severity=_severity(item.get("severity")),
            scanner_source="osv",
            description=description,
            file_path=_rel_path(item.get("file_path")),
            line_number=None,
            recommendation=recommendation,
        ))

    db.add_all(findings)
    db.commit()
    return findings


def save_secret_findings(scan_id: int, secret_results: list[dict], db: Session):
    findings = []

    for item in secret_results:
        path = _rel_path(item.get("File"))
        findings.append(Finding(
            scan_id=scan_id,
            title=_clip(f"Exposed Secret: {item.get('RuleID', 'Unknown Rule')}", 255),
            severity="HIGH",
            scanner_source="gitleaks",
            description=(
                f"Secret detected: {item.get('Description', 'Unknown secret')}\n"
                f"File: {path or 'Unknown'}\n"
                f"Rule ID: {item.get('RuleID', 'Unknown')}"
            ),
            file_path=path,
            line_number=item.get("StartLine"),
            # code_snippet jaan-bujh ke khali: secret DB mein nahi jaana chahiye
            recommendation=(
                "Remove the exposed secret, rotate the credential, and use "
                "environment variables or a secret manager."
            ),
        ))

    db.add_all(findings)
    db.commit()
    return findings