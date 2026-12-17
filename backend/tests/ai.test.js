import { jest } from "@jest/globals";
import request from "supertest";

const mockProtect = (req, res, next) => {
  req.user = { _id: "507f1f77bcf86cd799439011", username: "anas" };
  next();
};

jest.unstable_mockModule("../middlerware/auth.js", () => ({
  protect: mockProtect,
  default: mockProtect,
}));

const mockFindDoc = jest.fn();
const mockFindChat = jest.fn();
const mockCreateChat = jest.fn();
const mockChatWithContext = jest.fn();

jest.unstable_mockModule("../models/Document.js", () => ({
  default: { findOne: mockFindDoc },
}));

jest.unstable_mockModule("../models/AIChat.js", () => ({
  default: { findOne: mockFindChat, create: mockCreateChat },
}));

jest.unstable_mockModule("../utils/geminiService.js", () => ({
  chatWithContext: mockChatWithContext,
  generateFlashcards: jest.fn(),
  generateQuiz: jest.fn(),
  generateSummary: jest.fn(),
  explainConcept: jest.fn(),
}));

const { default: app } = await import("../server.js");

describe("AI Chat Endpoint - POST /ai/chat", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns 400 when documentId is invalid or question is missing", async () => {
    const res = await request(app)
      .post("/ai/chat")
      .send({ documentId: "invalid-id" });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("returns 404 when document is not found", async () => {
    mockFindDoc.mockResolvedValue(null);

    const res = await request(app).post("/ai/chat").send({
      documentId: "507f1f77bcf86cd799439099",
      question: "What is React?",
    });

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test("returns AI answer using the most relevant document chunk", async () => {
    mockFindDoc.mockResolvedValue({
      _id: "507f1f77bcf86cd799439012",
      chunks: [
        {
          content: "Express is a minimal web framework for Node.js",
          chunkIndex: 0,
        },
        {
          content: "React is a library for building user interfaces",
          chunkIndex: 1,
        },
      ],
    });

    mockFindChat.mockResolvedValue({
      _id: "507f1f77bcf86cd799439013",
      messages: [],
      save: jest.fn().mockResolvedValue(true),
    });

    mockChatWithContext.mockResolvedValue(
      "React is a library for building user interfaces.",
    );

    const res = await request(app).post("/ai/chat").send({
      documentId: "507f1f77bcf86cd799439012",
      question: "What is React?",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.answer).toBe(
      "React is a library for building user interfaces.",
    );
    expect(res.body.data.relevantChunks).toEqual([1]);
    expect(mockChatWithContext).toHaveBeenCalledTimes(1);
  });
});
