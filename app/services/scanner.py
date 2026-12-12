import json
import subprocess
import sys


def scan_python_code(repository_path: str) -> dict:
    # sys.executable -m bandit: Render pe PATH ki problem nahi aati
    result = subprocess.run(
        [sys.executable, "-m", "bandit", "-r", str(repository_path), "-f", "json", "-q"],
        capture_output=True,
        text=True,
        timeout=120
    )

    # Bandit: 0 = no issues, 1 = issues found. Baaki sab error hai
    if result.returncode not in (0, 1):
        raise RuntimeError(f"Bandit scan failed: {result.stderr.strip()[:300]}")

    if not result.stdout.strip():
        return {"results": []}

    return json.loads(result.stdout)