import api from "./api";

// Get the complete agent report for a security finding
export const getAgentReport = async (findingId) => {
  const response = await api.get(
    `/agent-reports/findings/${findingId}`
  );

  return response.data;
};
