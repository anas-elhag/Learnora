import axiosInstance from "../utils/axiosInstance";

const formatError = (error, fallback) => {
  const data = error.response?.data;
  return {
    ...data,
    message: data?.error || data?.message || fallback,
  };
};

export const register = async (name, email, password) => {
  try {
    const response = await axiosInstance.post("/auth/register", {
      username: name,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to register");
  }
};

export const login = async (email, password) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to login");
  }
};

export const getMe = async () => {
  try {
    const response = await axiosInstance.get("/auth/profile");
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch user data");
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
