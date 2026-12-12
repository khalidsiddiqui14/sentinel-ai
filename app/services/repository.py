import tempfile
import shutil
from pathlib import Path

from git import Repo, GitCommandError
from app.services.validators import validate_repository_url


def clone_repository(repository_url: str) -> str:
    """Repository clone karke sirf local path (str) return karta hai."""
    repository_url = validate_repository_url(repository_url)
    temp_dir = tempfile.mkdtemp(prefix="sentinelai_")

    try:
        Repo.clone_from(
            repository_url,
            temp_dir,
            depth=1
        )
        return temp_dir

    except GitCommandError as e:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise ValueError(f"Unable to clone repository: {e}")


def cleanup_repository(repository_path: str):
    shutil.rmtree(Path(repository_path), ignore_errors=True)