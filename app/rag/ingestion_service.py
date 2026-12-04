import hashlib
from pathlib import Path

from app.rag.vector_store import store_documents


KNOWLEDGE_BASE_PATH = Path("knowledge_base/security")

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150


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
        raise FileNotFoundError(
            f"Knowledge base folder not found: {KNOWLEDGE_BASE_PATH}"
        )

    documents = []
    metadatas = []
    ids = []

    for file_path in KNOWLEDGE_BASE_PATH.rglob("*"):
        if not file_path.is_file():
            continue

        if file_path.suffix.lower() not in {".md", ".txt"}:
            continue

        content = file_path.read_text(encoding="utf-8")
        chunks = split_into_chunks(content)

        for index, chunk in enumerate(chunks):
            unique_value = f"{file_path}:{index}:{chunk}"
            chunk_id = hashlib.sha256(
                unique_value.encode("utf-8")
            ).hexdigest()

            documents.append(chunk)

            metadatas.append({
                "source": str(file_path),
                "chunk_index": index
            })

            ids.append(chunk_id)

    store_documents(documents, metadatas, ids)

    return len(documents)
