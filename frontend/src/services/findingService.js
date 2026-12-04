import api from "./api";

// Get findings with optional filters and pagination
export const getFindings = async ({
  severity,
  scanner_source,
  skip = 0,
  limit = 10,
} = {}) => {
  const response = await api.get("/findings/", {
    params: {
      severity,
      scanner_source,
      skip,
      limit,
    },
  });

  return response.data;
};

// Get total findings count
export const getFindingsCount = async ({
  severity,
  scanner_source,
} = {}) => {
  const response = await api.get("/findings/count", {
    params: {
      severity,
      scanner_source,
    },
  });

  return response.data;
};

// Get details of a specific finding
export const getFindingDetails = async (findingId) => {
  const response = await api.get(`/findings/${findingId}`);

  return response.data;
};
