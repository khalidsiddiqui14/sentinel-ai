import re
from urllib.parse import urlparse

# GitHub: owner (letters, digits, hyphen) / repo (letters, digits, . _ -)
_OWNER = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
_REPO = re.compile(r"^[A-Za-z0-9._-]{1,100}$")


def validate_repository_url(repository_url: str) -> str:
    repository_url = (repository_url or "").strip()
    parsed = urlparse(repository_url)

    if parsed.scheme != "https":
        raise ValueError("Only HTTPS repository URLs are allowed")

    if parsed.hostname not in ("github.com", "www.github.com"):
        raise ValueError("Only GitHub repositories are allowed")

    if parsed.port not in (None, 443):
        raise ValueError("Invalid repository port")

    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError("Invalid repository URL")

    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) != 2:
        raise ValueError("URL must look like https://github.com/owner/repository")

    owner, repo = parts
    if repo.endswith(".git"):
        repo = repo[:-4]

    if not _OWNER.match(owner) or not _REPO.match(repo) or repo in (".", ".."):
        raise ValueError("Invalid GitHub owner or repository name")

    return f"https://github.com/{owner}/{repo}"