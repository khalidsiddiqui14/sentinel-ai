import api from "./api";

// Create a new project
export const createProject = async (projectData) => {
  const response = await api.post("/projects/", {
    name: projectData.name,
    repository_url: projectData.repository_url,
  });

  return response.data;
};

// Get all projects with pagination
export const getProjects = async (skip = 0, limit = 10) => {
  const response = await api.get("/projects/", {
    params: {
      skip,
      limit,
    },
  });

  return response.data;
};

// Get total project count
export const getProjectCount = async () => {
  const response = await api.get("/projects/count");

  return response.data;
};

// Update an existing project
export const updateProject = async (projectId, projectData) => {
  const response = await api.put(`/projects/${projectId}`, {
    name: projectData.name,
    repository_url: projectData.repository_url,
  });

  return response.data;
};

// Delete a project
export const deleteProject = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}`);

  return response.data;
};
