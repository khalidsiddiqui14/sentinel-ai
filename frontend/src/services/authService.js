import api from "./api";

// Register a new user
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", {
    username: userData.username,
    email: userData.email,
    password: userData.password,
  });

  return response.data;
};

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", {
    email: credentials.email,
    password: credentials.password,
  });

  const { access_token, token_type } = response.data;

  if (!access_token) {
    throw new Error("Login successful but access token was not returned.");
  }

  localStorage.setItem("access_token", access_token);
  localStorage.setItem("token_type", token_type || "bearer");

  return response.data;
};

// Get currently authenticated user
export const getCurrentUser = async () => {
  const response = await api.get("/users/me");

  return response.data;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("token_type");
};
