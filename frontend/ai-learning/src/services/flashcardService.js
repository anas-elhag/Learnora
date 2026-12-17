import axiosInstance from "../utils/axiosInstance";

const formatError = (error, fallback) => {
  const data = error.response?.data;
  return {
    ...data,
    message: data?.error || data?.message || fallback,
  };
};

export const getFlashcardSets = async () => {
  try {
    const response = await axiosInstance.get("/flashcards");
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch flashcard sets");
  }
};

export const getFlashcardsForDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(`/flashcards/${documentId}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch flashcards");
  }
};

export const reviewFlashcard = async (cardId, cardIndex) => {
  try {
    const response = await axiosInstance.post(`/flashcards/${cardId}/review`, {
      cardIndex,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to review flashcard");
  }
};

export const toggleStar = async (cardId) => {
  try {
    const response = await axiosInstance.put(`/flashcards/${cardId}/star`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to star flashcard");
  }
};

export const toggleSetStar = async (setId) => {
  try {
    const response = await axiosInstance.put(`/flashcards/set/${setId}/star`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to star flashcard set");
  }
};
