import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in backend/.env");
  }
  return new GoogleGenAI({ apiKey });
};

const callGemini = async (prompt, actionLabel) => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    if (!response?.text) {
      throw new Error(`Empty response from Gemini during ${actionLabel}`);
    }

    return response.text;
  } catch (error) {
    console.error(`[Gemini Error - ${actionLabel}]:`, {
      message: error.message,
      status: error.status,
      details: error,
    });
    throw new Error(error.message || `Failed during ${actionLabel}`);
  }
};

export const generateFlashcards = async (text, count = 10) => {
  const prompt = `
Generate ${count} educational flashcards based ONLY on the text below.
Return ONLY valid JSON array with this exact format (no markdown, no extra text):
[{"question": "...", "answer": "...", "difficulty": "easy"}]

Text:
${text.slice(0, 15000)}
`;

  const raw = await callGemini(prompt, "generateFlashcards");
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
};

export const generateQuiz = async (text, numQuestions = 5) => {
  const prompt = `
Generate a ${numQuestions}-question multiple-choice quiz based ONLY on the text below.
Return ONLY valid JSON array with this exact format (no markdown, no extra text):
[{
  "question": "...",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": "Option A",
  "explanation": "...",
  "difficulty": "medium"
}]

Text:
${text.slice(0, 15000)}
`;

  const raw = await callGemini(prompt, "generateQuiz");
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
};

export const generateSummary = async (text) => {
  const prompt = `Summarize the following study material clearly with key bullet points:\n\n${text.slice(0, 15000)}`;
  return await callGemini(prompt, "generateSummary");
};

export const chatWithContext = async (question, chunks = []) => {
  const contextText = Array.isArray(chunks)
    ? chunks
        .map((c) => (typeof c === "string" ? c : c.content || ""))
        .join("\n\n")
    : String(chunks || "");

  const prompt = `
Answer the user's question based on the context below. Reply in the same language as the question.

Context:
${contextText.slice(0, 15000)}

Question: ${question}
`;

  return await callGemini(prompt, "chatWithContext");
};

export const explainConcept = async (concept, context = "") => {
  const prompt = `Explain the concept "${concept}" clearly and simply using the context below:\n\n${context.slice(0, 10000)}`;
  return await callGemini(prompt, "explainConcept");
};
