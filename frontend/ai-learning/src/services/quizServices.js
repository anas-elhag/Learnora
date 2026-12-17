import axiosInstance from "../utils/axiosInstance";

const formatError = (error, fallback) => {
  const data = error.response?.data;
  return {
    ...data,
    message: data?.error || data?.message || fallback,
  };
};

export const getQuizzesForDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(`/quizzes/${documentId}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch quizzes");
  }
};

export const getQuizById = async (quizId) => {
  try {
    const response = await axiosInstance.get(`/quizzes/quiz/${quizId}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch quiz");
  }
};

export const submitQuiz = async (quizId, answers) => {
  try {
    const response = await axiosInstance.post(`/quizzes/${quizId}/submit`, {
      answers,
    });
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to submit quiz");
  }
};

export const getQuizResults = async (quizId) => {
  try {
    const response = await axiosInstance.get(`/quizzes/${quizId}/results`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to fetch quiz results");
  }
};

export const deleteQuiz = async (quizId) => {
  try {
    const response = await axiosInstance.delete(`/quizzes/${quizId}`);
    return response.data;
  } catch (error) {
    throw formatError(error, "Failed to delete quiz");
  }
};
