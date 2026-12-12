import json
import shutil
import subprocess
from pathlib import Path

# Render build ke time ye binary yahan download hogi (neeche build command dekho)
LOCAL_OSV = Path(__file__).resolve().parents[2] / "bin" / "osv-scanner"


def _osv_binary() -> str:
    if LOCAL_OSV.exists():
        return str(LOCAL_OSV)
    found = shutil.which("osv-scanner")
    if found:
        return found
    raise RuntimeError("osv-scanner binary not found on server")


def scan_dependencies(repository_path: str) -> dict:
    binary = _osv_binary()

    result = subprocess.run(
        [binary, "scan", "source", "-r", str(repository_path), "--format", "json"],
        capture_output=True,
        text=True,
        timeout=180,
    )

    # 0 = no vulns, 1 = vulns found, 128 = no packages found (error nahi hai)
    if result.returncode not in (0, 1, 128):
        raise RuntimeError(f"OSV-Scanner failed: {result.stderr.strip()[:300]}")

    if not result.stdout.strip():
        return {"results": []}

    return json.loads(result.stdout)