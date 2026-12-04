from app.rag.retrieval_service import retrieve_relevant_documents


def research_agent(state: dict) -> dict:
    query = (
        f"{state.get('title', '')} "
        f"{state.get('description', '')}"
    ).strip()

    try:
        documents = retrieve_relevant_documents(
            query=query,
            top_k=3
        )

        context = "\n\n".join(
            f"Source: {doc['source']}\n{doc['content']}"
            for doc in documents
        )

        return {
            "research_context": context or "No relevant knowledge found."
        }

    except Exception as exc:
        return {
            "errors": [f"Research Agent failed: {str(exc)}"]
        }
