import axiosInstance from "../utils/axiosInstance";

export const getDashboard = async () => {
  try {
    const response = await axiosInstance.get("/progress/dashboard");
    return response.data;
  } catch (error) {
    const data = error.response?.data;
    throw {
      ...data,
      message: data?.error || data?.message || "Failed to fetch dashboard data",
    };
  }
};
