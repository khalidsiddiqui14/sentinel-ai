import os

import chromadb

from app.rag.embedding_service import generate_embeddings

# Env se badal sakte ho (Render par paid disk ho to wahan ka path)
CHROMA_PATH = os.getenv("CHROMA_PATH", "./chroma_db")
COLLECTION_NAME = "sentinelai_security_knowledge"

_client = None
_collection = None


def _get_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(path=CHROMA_PATH)
    return _client


def get_collection():
    global _collection
    if _collection is None:
        _collection = _get_client().get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def reset_collection():
    """Purana data hata ke khali collection banata hai (re-ingest se pehle)."""
    global _collection
    client = _get_client()
    try:
        client.delete_collection(COLLECTION_NAME)
    except Exception:
        pass
    _collection = None
    return get_collection()


def store_documents(documents: list[str], metadatas: list[dict], ids: list[str]):
    if not documents:
        return

    embeddings = generate_embeddings(documents)

    get_collection().upsert(
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
        ids=ids,
    )