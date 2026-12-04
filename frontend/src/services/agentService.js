import api from "./api";

// Run the LangGraph security analysis workflow
export const analyzeFindingWithAgents = async (findingId) => {
  const response = await api.post(
    `/agents/findings/${findingId}/analyze`
  );

  return response.data;
};
