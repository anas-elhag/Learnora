import mongoose from "mongoose";
import AIChat from "../models/AIChat.js";
import Document from "../models/Document.js";
import Flashcard from "../models/Flashcards.js";
import Quiz from "../models/Quiz.js";
import * as geminiService from "../utils/geminiService.js";
import { findRelevantChunks } from "../utils/textChunker.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const generateFlashcards = async (req, res, next) => {
  try {
    const { documentId, count = 10 } = req.body;

    if (!documentId || !isValidObjectId(documentId)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId",
        statusCode: 400,
      });
    }

    const safeCount = Math.min(Math.max(parseInt(count, 10) || 10, 1), 30);

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: "ready",
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found or not ready",
        statusCode: 404,
      });
    }

    if (!document.extractedText || !document.extractedText.trim()) {
      return res.status(400).json({
        success: false,
        error: "Document has no extracted text to process",
        statusCode: 400,
      });
    }

    const cards = await geminiService.generateFlashcards(
      document.extractedText,
      safeCount,
    );

    if (!Array.isArray(cards) || cards.length === 0) {
      return res.status(502).json({
        success: false,
        error: "Failed to generate valid flashcards from AI service",
        statusCode: 502,
      });
    }

    const flashcardSet = await Flashcard.create({
      userId: req.user._id,
      documentId: document._id,
      cards: cards.map((card) => ({
        question: card.question,
        answer: card.answer,
        difficulty: card.difficulty,
        reviewCount: 0,
        isStarred: false,
      })),
    });

    res.status(201).json({
      success: true,
      data: flashcardSet,
      message: "Flashcards generated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const generateQuiz = async (req, res, next) => {
  try {
    const { documentId, numQuestions = 5, title } = req.body;

    if (!documentId || !isValidObjectId(documentId)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId",
        statusCode: 400,
      });
    }

    const safeNumQuestions = Math.min(
      Math.max(parseInt(numQuestions, 10) || 5, 1),
      25,
    );

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: "ready",
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found or not ready",
        statusCode: 404,
      });
    }

    if (!document.extractedText || !document.extractedText.trim()) {
      return res.status(400).json({
        success: false,
        error: "Document has no extracted text to process",
        statusCode: 400,
      });
    }

    const questions = await geminiService.generateQuiz(
      document.extractedText,
      safeNumQuestions,
    );

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(502).json({
        success: false,
        error: "Failed to generate valid quiz questions from AI service",
        statusCode: 502,
      });
    }

    const quiz = await Quiz.create({
      userId: req.user._id,
      documentId: document._id,
      title: title?.trim() || `${document.title} - Quiz`,
      questions: questions,
      totalQuestions: questions.length,
      userAnswers: [],
      score: 0,
    });

    res.status(201).json({
      success: true,
      data: quiz,
      message: "Quiz generated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const generateSummary = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId || !isValidObjectId(documentId)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId",
        statusCode: 400,
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: "ready",
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found or not ready",
        statusCode: 404,
      });
    }

    if (!document.extractedText || !document.extractedText.trim()) {
      return res.status(400).json({
        success: false,
        error: "Document has no extracted text to summarize",
        statusCode: 400,
      });
    }

    const summary = await geminiService.generateSummary(document.extractedText);

    res.status(200).json({
      success: true,
      data: {
        documentId: document._id,
        title: document.title,
        summary,
      },
      message: "Summary generated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const chat = async (req, res, next) => {
  try {
    const { documentId, question } = req.body;

    if (
      !documentId ||
      !isValidObjectId(documentId) ||
      !question ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId and question",
        statusCode: 400,
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: "ready",
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found or not ready",
        statusCode: 404,
      });
    }

    let relevantChunks = findRelevantChunks(document.chunks, question, 3);

    if (
      relevantChunks.length === 0 &&
      document.chunks &&
      document.chunks.length > 0
    ) {
      relevantChunks = document.chunks.slice(0, 3);
    }

    if (relevantChunks.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Document has no content chunks available for chat",
        statusCode: 400,
      });
    }

    const chunkIndices = relevantChunks.map((c) => c.chunkIndex);

    let chatHistory = await AIChat.findOne({
      userId: req.user._id,
      documentId: document._id,
    });

    if (!chatHistory) {
      chatHistory = await AIChat.create({
        userId: req.user._id,
        documentId: document._id,
        messages: [],
      });
    }

    const answer = await geminiService.chatWithContext(
      question.trim(),
      relevantChunks,
    );

    chatHistory.messages.push(
      {
        role: "user",
        content: question.trim(),
        timestamp: new Date(),
        relevantChunks: [],
      },
      {
        role: "assistant",
        content: answer,
        timestamp: new Date(),
        relevantChunks: chunkIndices,
      },
    );

    await chatHistory.save();

    res.status(200).json({
      success: true,
      data: {
        question: question.trim(),
        answer,
        relevantChunks: chunkIndices,
        chatHistoryId: chatHistory._id,
      },
      message: "Response generated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept } = req.body;

    if (
      !documentId ||
      !isValidObjectId(documentId) ||
      !concept ||
      !concept.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId and concept",
        statusCode: 400,
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: "ready",
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found or not ready",
        statusCode: 404,
      });
    }

    let relevantChunks = findRelevantChunks(document.chunks, concept, 3);

    if (
      relevantChunks.length === 0 &&
      document.chunks &&
      document.chunks.length > 0
    ) {
      relevantChunks = document.chunks.slice(0, 3);
    }

    if (relevantChunks.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Document has no content chunks available to explain",
        statusCode: 400,
      });
    }

    const context = relevantChunks.map((c) => c.content).join("\n\n");

    const explanation = await geminiService.explainConcept(
      concept.trim(),
      context,
    );

    res.status(200).json({
      success: true,
      data: {
        concept: concept.trim(),
        explanation,
        relevantChunks: relevantChunks.map((c) => c.chunkIndex),
      },
      message: "Explanation generated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getChatHistory = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    if (!documentId || !isValidObjectId(documentId)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid documentId",
        statusCode: 400,
      });
    }

    const chatHistory = await AIChat.findOne({
      userId: req.user._id,
      documentId: documentId,
    }).select("messages");

    if (!chatHistory) {
      return res.status(200).json({
        success: true,
        data: [],
        message: "No chat history found for this document",
      });
    }

    res.status(200).json({
      success: true,
      data: chatHistory.messages,
      message: "Chat history retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};
