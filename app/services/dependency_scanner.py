import json
import subprocess


def scan_dependencies(repository_path: str) -> dict:
    result = subprocess.run(
        ["osv-scanner", "scan", "source", "-r", repository_path, "--format", "json"],
        capture_output=True,
        text=True,
        timeout=180
    )

    if result.returncode not in (0, 1):
        raise RuntimeError(f"OSV-Scanner failed: {result.stderr}")

    return json.loads(result.stdout)
