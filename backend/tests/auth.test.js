import { jest } from "@jest/globals";
import request from "supertest";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_key";
process.env.GEMINI_API_KEY =
  process.env.GEMINI_API_KEY || "test_gemini_api_key";

const mockFindOne = jest.fn();
const mockCreate = jest.fn();
const mockFindById = jest.fn();

jest.unstable_mockModule("../models/User.js", () => ({
  default: {
    findOne: mockFindOne,
    create: mockCreate,
    findById: mockFindById,
  },
}));

const { default: app } = await import("../server.js");

describe("Authentication Endpoints - /auth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("POST /auth/register returns 400 when required fields are missing", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "anas@example.com" });

    expect(res.statusCode).toBe(400);
  });

  test("POST /auth/register returns 400 when user already exists", async () => {
    mockFindOne.mockResolvedValue({
      _id: "existing_id",
      email: "anas@example.com",
    });

    const res = await request(app).post("/auth/register").send({
      username: "anas",
      email: "anas@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("User already exists with this email");
  });

  test("POST /auth/register creates a new user and returns 201 with JWT token", async () => {
    mockFindOne.mockResolvedValue(null);
    mockCreate.mockResolvedValue({
      _id: "507f1f77bcf86cd799439021",
      username: "anas",
      email: "anas@example.com",
    });

    const res = await request(app).post("/auth/register").send({
      username: "anas",
      email: "anas@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("anas@example.com");
  });

  test("POST /auth/login returns 401 when credentials are invalid", async () => {
    mockFindOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    const res = await request(app).post("/auth/login").send({
      email: "wrong@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe("Invalid credentials");
  });

  test("POST /auth/login returns 200 and JWT token on valid credentials", async () => {
    const mockUser = {
      _id: "507f1f77bcf86cd799439021",
      username: "anas",
      email: "anas@example.com",
      matchPassword: jest.fn().mockResolvedValue(true),
    };

    mockFindOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    const res = await request(app).post("/auth/login").send({
      email: "anas@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });
});
