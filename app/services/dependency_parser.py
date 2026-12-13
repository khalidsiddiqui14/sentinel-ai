def _severity(vulnerability: dict) -> str:
    sev = (vulnerability.get("database_specific") or {}).get("severity")
    if sev:
        return str(sev).upper()

    # CVSS score numeric mile to usse andaaza lagao
    for item in vulnerability.get("severity") or []:
        try:
            score = float(item.get("score"))
        except (TypeError, ValueError):
            continue  # vector string hai (CVSS:3.1/...), score nahi
        if score >= 9.0:
            return "CRITICAL"
        if score >= 7.0:
            return "HIGH"
        if score >= 4.0:
            return "MEDIUM"
        return "LOW"

    return "UNKNOWN"


def parse_osv_results(osv_data: dict) -> list[dict]:
    findings = []
    seen = set()

    for result in (osv_data or {}).get("results", []) or []:
        source_path = (result.get("source") or {}).get("path")

        for package_result in result.get("packages", []) or []:
            package = package_result.get("package") or {}
            package_name = package.get("name", "unknown")
            package_version = package.get("version", "unknown")

            for vulnerability in package_result.get("vulnerabilities", []) or []:
                vuln_id = vulnerability.get("id")

                key = (package_name, package_version, vuln_id)
                if key in seen:
                    continue
                seen.add(key)

                fixed_versions = []
                for affected in vulnerability.get("affected", []) or []:
                    # Sirf isi package ke fixes
                    affected_name = (affected.get("package") or {}).get("name")
                    if affected_name and affected_name != package_name:
                        continue
                    for version_range in affected.get("ranges", []) or []:
                        for event in version_range.get("events", []) or []:
                            if event.get("fixed") and event["fixed"] not in fixed_versions:
                                fixed_versions.append(event["fixed"])

                findings.append({
                    "title": f"{package_name} {package_version}: "
                             f"{vulnerability.get('summary') or vuln_id}",
                    "severity": _severity(vulnerability),
                    "description": vulnerability.get("details", "") or "",
                    "package_name": package_name,
                    "package_version": package_version,
                    "vulnerability_id": vuln_id,
                    "aliases": vulnerability.get("aliases", []) or [],
                    "fixed_versions": fixed_versions,
                    "file_path": source_path,
                })

    return findings