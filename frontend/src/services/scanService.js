import api from "./api";

// Start a security scan for a project
export const createScan = async (projectId) => {
  const response = await api.post(`/scans/${projectId}`);

  return response.data;
};

// Get scan history with pagination
export const getScans = async (skip = 0, limit = 10) => {
  const response = await api.get("/scans/", {
    params: {
      skip,
      limit,
    },
  });

  return response.data;
};

// Get total scan count
export const getScanCount = async () => {
  const response = await api.get("/scans/count");

  return response.data;
};

// Get scan details
export const getScanDetails = async (scanId) => {
  const response = await api.get(`/scans/${scanId}`);

  return response.data;
};

// Get scan statistics
export const getScanStatistics = async (scanId) => {
  const response = await api.get(`/scans/${scanId}/statistics`);

  return response.data;
};

// Get total findings count for a scan
export const getScanFindingsCount = async (scanId) => {
  const response = await api.get(
    `/scans/${scanId}/findings/count`
  );

  return response.data;
};

// Get findings belonging to a scan
export const getScanFindings = async (
  scanId,
  {
    severity,
    scanner_source,
    skip = 0,
    limit = 10,
  } = {}
) => {
  const response = await api.get(
    `/scans/${scanId}/findings`,
    {
      params: {
        severity,
        scanner_source,
        skip,
        limit,
      },
    }
  );

  return response.data;
};
