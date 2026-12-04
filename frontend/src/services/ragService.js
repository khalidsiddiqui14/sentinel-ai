import api from "./api";

// Ingest security knowledge-base documents
export const ingestKnowledgeBase = async () => {
  const response = await api.post("/rag/ingest");

  return response.data;
};

// Ask a security question using RAG
export const askSecurityQuestion = async (question) => {
  const response = await api.post("/rag/ask", {
    question,
  });

  return response.data;
};
