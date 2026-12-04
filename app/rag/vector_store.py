import chromadb

from app.rag.embedding_service import generate_embeddings


CHROMA_PATH = "./chroma_db"
COLLECTION_NAME = "sentinelai_security_knowledge"

client = chromadb.PersistentClient(path=CHROMA_PATH)

collection = client.get_or_create_collection(
    name=COLLECTION_NAME,
    metadata={"hnsw:space": "cosine"}
)


def store_documents(
    documents: list[str],
    metadatas: list[dict],
    ids: list[str]
):
    if not documents:
        return

    embeddings = generate_embeddings(documents)

    collection.upsert(
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
        ids=ids
    )


def get_collection():
    return collection
