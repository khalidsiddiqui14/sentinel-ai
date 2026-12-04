import api from "./api";

// Get dashboard summary and security metrics
export const getDashboardSummary = async () => {
  const response = await api.get("/dashboard/summary");

  return response.data;
};
