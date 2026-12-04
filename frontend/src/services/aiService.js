import api from "./api";

// Generate AI analysis for a security finding
export const analyzeFinding = async (findingId) => {
  const response = await api.post(
    `/ai/findings/${findingId}/analyze`
  );

  return response.data;
};
