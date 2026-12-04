from urllib.parse import urlparse


def validate_repository_url(repository_url: str) -> str:
    parsed = urlparse(repository_url)

    if parsed.scheme != "https":
        raise ValueError("Only HTTPS repository URLs are allowed")

    if parsed.hostname != "github.com":
        raise ValueError("Only GitHub repositories are allowed")

    if parsed.port not in (None, 443):
        raise ValueError("Invalid repository port")

    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError("Invalid repository URL")

    if not parsed.path.strip("/"):
        raise ValueError("Repository path is required")

    return repository_url
