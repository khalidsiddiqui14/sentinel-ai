import tempfile
import shutil
from pathlib import Path

from git import Repo, GitCommandError
from app.services.validators import validate_repository_url


def clone_repository(repository_url: str) -> tuple[str, str]:
    repository_url = validate_repository_url(repository_url)
    temp_dir = tempfile.mkdtemp(prefix="sentinelai_")

    try:
        Repo.clone_from(
            repository_url,
            temp_dir,
            depth=1,
            no_checkout=False
        )

        return temp_dir, "Repository cloned successfully"

    except GitCommandError:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise ValueError("Unable to clone repository")


def cleanup_repository(repository_path: str):
    shutil.rmtree(Path(repository_path), ignore_errors=True)
