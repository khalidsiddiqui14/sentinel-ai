
from app.rag.embedding_service import generate_embeddings
from app.rag.vector_store import get_collection


def retrieve_relevant_documents(
    query: str,
    top_k: int = 3
) -> list[dict]:

    if not query.strip():
        raise ValueError("Search query cannot be empty")

    if not 1 <= top_k <= 10:
        raise ValueError("top_k must be between 1 and 10")

    collection = get_collection()

    if collection.count() == 0:
        return []

    query_embedding = generate_embeddings([query])[0]

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, collection.count()),
        include=["documents", "metadatas", "distances"]
    )

    retrieved_documents = []

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for document, metadata, distance in zip(
        documents, metadatas, distances
    ):
        retrieved_documents.append({
            "content": document,
            "source": metadata.get("source", "unknown"),
            "distance": distance
        })

    return retrieved_documents
