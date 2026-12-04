import json
import subprocess


def scan_python_code(repository_path: str) -> dict:
    result = subprocess.run(
        ["bandit", "-r", repository_path, "-f", "json", "-q"],
        capture_output=True,
        text=True,
        timeout=120
    )

    if result.returncode not in (0, 1):
        raise RuntimeError("Bandit security scan failed")

    return json.loads(result.stdout)
