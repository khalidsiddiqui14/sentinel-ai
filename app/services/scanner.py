import json
import subprocess
import sys


def scan_python_code(repository_path: str) -> dict:
    result = subprocess.run(
        [sys.executable, "-m", "bandit", "-r", str(repository_path), "-f", "json", "-q"],
        capture_output=True,
        text=True,
        timeout=120,
    )

    print(f"Bandit: path={repository_path} returncode={result.returncode} "
          f"stdout_len={len(result.stdout)} stderr={result.stderr.strip()[:200]!r}")

    if result.returncode not in (0, 1):
        raise RuntimeError(f"Bandit scan failed: {result.stderr.strip()[:300]}")

    if not result.stdout.strip():
        return {"results": []}

    data = json.loads(result.stdout)
    print(f"Bandit: results={len(data.get('results', []))} "
          f"loc={data.get('metrics', {}).get('_totals', {}).get('loc')}")
    return data