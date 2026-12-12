import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

# Render build ke time ye binary yahan download hogi (neeche build command dekho)
LOCAL_GITLEAKS = Path(__file__).resolve().parents[2] / "bin" / "gitleaks"


def _gitleaks_binary() -> str:
    if LOCAL_GITLEAKS.exists():
        return str(LOCAL_GITLEAKS)
    found = shutil.which("gitleaks")
    if found:
        return found
    raise RuntimeError("gitleaks binary not found on server")


def scan_secrets(repository_path: str) -> list[dict]:
    binary = _gitleaks_binary()

    fd, report_path = tempfile.mkstemp(suffix=".json", prefix="gitleaks_")
    os.close(fd)

    try:
        result = subprocess.run(
            [
                binary, "dir", str(repository_path),
                "--report-format", "json",
                "--report-path", report_path,
                "--redact",
                "--no-banner",
            ],
            capture_output=True,
            text=True,
            timeout=120,
        )

        # 0 = no leaks, 1 = leaks found, baaki = error
        if result.returncode not in (0, 1):
            raise RuntimeError(f"Gitleaks failed: {result.stderr.strip()[:300]}")

        content = Path(report_path).read_text().strip()
        return json.loads(content) if content else []

    finally:
        try:
            os.remove(report_path)
        except OSError:
            pass