import axiosInstance from "../utils/axiosInstance";

const formatError = (error, fallback) => {
  const data = error.response?.data;
  return {
    ...data,
    message: data?.error || data?.message || fallback,
  };
};

export const generateFlashcards = async (documentId, count) => {
  try {
    const response = await axiosInstance.post("/ai/generate-flashcards", {
      documentId,
      count,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to generate flashcards");
  }
};

export const generateQuiz = async (documentId, numQuestions, title) => {
  try {
    const response = await axiosInstance.post("/ai/generate-quiz", {
      documentId,
      numQuestions,
      title,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to generate quiz");
  }
};

export const generateSummary = async (documentId) => {
  try {
    const response = await axiosInstance.post("/ai/generate-summary", {
      documentId,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to generate summary");
  }
};

export const chatWithDocument = async (documentId, question) => {
  try {
    const response = await axiosInstance.post("/ai/chat", {
      documentId,
      question,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to chat with document");
  }
};

export const explainConcept = async (documentId, concept) => {
  try {
    const response = await axiosInstance.post("/ai/explain-concept", {
      documentId,
      concept,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to explain concept");
  }
};

export const getChatHistory = async (documentId) => {
  try {
    const response = await axiosInstance.get(`/ai/chat-history/${documentId}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch chat history");
  }
};
