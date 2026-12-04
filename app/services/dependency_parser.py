def parse_osv_results(osv_data: dict) -> list[dict]:
    findings = []

    for result in osv_data.get("results", []):
        source_path = result.get("source", {}).get("path")

        for package_result in result.get("packages", []):
            package = package_result.get("package", {})
            package_name = package.get("name", "unknown")
            package_version = package.get("version", "unknown")

            for vulnerability in package_result.get("vulnerabilities", []):
                database_info = vulnerability.get("database_specific") or {}

                fixed_versions = []
                for affected in vulnerability.get("affected", []):
                    for version_range in affected.get("ranges", []):
                        for event in version_range.get("events", []):
                            if event.get("fixed"):
                                fixed_versions.append(event["fixed"])

                findings.append({
                    "title": vulnerability.get("summary") or vulnerability.get("id"),
                    "severity": database_info.get("severity", "UNKNOWN").upper(),
                    "description": vulnerability.get("details", ""),
                    "package_name": package_name,
                    "package_version": package_version,
                    "vulnerability_id": vulnerability.get("id"),
                    "aliases": vulnerability.get("aliases", []),
                    "fixed_versions": list(set(fixed_versions)),
                    "file_path": source_path
                })

    return findings
