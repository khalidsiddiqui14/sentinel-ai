import json
import subprocess


def scan_secrets(repository_path: str) -> list[dict]:
    result = subprocess.run(
        ["gitleaks", "dir", repository_path, "--report-format", "json", "--report-path", "/dev/stdout", "--redact"],
        capture_output=True,
        text=True,
        timeout=120
    )

    if result.returncode not in (0, 1):
        raise RuntimeError(f"Gitleaks failed: {result.stderr}")

    return json.loads(result.stdout) if result.stdout.strip() else []
