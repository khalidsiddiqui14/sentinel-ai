import hashlib
from pathlib import Path

from app.rag.vector_store import reset_collection, store_documents

# Project root = app/rag/ se do level upar
PROJECT_ROOT = Path(__file__).resolve().parents[2]
KNOWLEDGE_BASE_PATH = PROJECT_ROOT / "knowledge_base" / "security"

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
BATCH_SIZE = 64


def split_into_chunks(text: str) -> list[str]:
    text = text.strip()
    if not text:
        return []

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))

        if end < len(text):
            boundary = text.rfind(" ", start, end)
            if boundary > start:
                end = boundary

        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        start = max(end - CHUNK_OVERLAP, start + 1)

    return chunks


def ingest_knowledge_base() -> int:
    if not KNOWLEDGE_BASE_PATH.exists():
        raise RuntimeError(
            "Knowledge base folder nahi mila. "
            "knowledge_base/security/ mein .md ya .txt files rakho aur GitHub par push karo."
        )

    documents, metadatas, ids = [], [], []

    for file_path in sorted(KNOWLEDGE_BASE_PATH.rglob("*")):
        if not file_path.is_file() or file_path.suffix.lower() not in {".md", ".txt"}:
            continue

        try:
            content = file_path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError) as exc:
            print(f"Skipping {file_path.name}: {exc}")
            continue

        relative = file_path.relative_to(PROJECT_ROOT).as_posix()

        for index, chunk in enumerate(split_into_chunks(content)):
            chunk_id = hashlib.sha256(f"{relative}:{index}:{chunk}".encode("utf-8")).hexdigest()
            documents.append(chunk)
            metadatas.append({"source": relative, "chunk_index": index})
            ids.append(chunk_id)

    if not documents:
        raise RuntimeError("Knowledge base folder khali hai (koi .md ya .txt file nahi mili).")

    # Purana data hatao, taaki stale/duplicate chunks na rahein
    reset_collection()

    for i in range(0, len(documents), BATCH_SIZE):
        store_documents(
            documents[i : i + BATCH_SIZE],
            metadatas[i : i + BATCH_SIZE],
            ids[i : i + BATCH_SIZE],
        )

    return len(documents)