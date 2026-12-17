import axiosInstance from "../utils/axiosInstance";

const formatError = (error, fallback) => {
  const data = error.response?.data;
  return {
    ...data,
    message: data?.error || data?.message || fallback,
  };
};

export const getDocuments = async () => {
  try {
    const response = await axiosInstance.get("/documents");
    return response.data.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch documents");
  }
};

export const getDocumentById = async (id) => {
  try {
    const response = await axiosInstance.get(`/documents/${id}`);
    return response.data.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch document");
  }
};

export const uploadDocument = async (formData) => {
  try {
    const response = await axiosInstance.post("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to upload document");
  }
};

export const updateDocument = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/documents/${id}`, data);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to update document");
  }
};

export const deleteDocument = async (id) => {
  try {
    const response = await axiosInstance.delete(`/documents/${id}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to delete document");
  }
};
