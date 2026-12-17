import { chunkText, findRelevantChunks } from "../utils/textChunker.js";

describe("Text Chunker & Keyword Retrieval (RAG)", () => {
  test("returns an empty array when input text is empty or invalid", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   ")).toEqual([]);
    expect(chunkText(null)).toEqual([]);
  });

  test("splits long text into multiple overlapping chunks", () => {
    const sampleText = Array(120).fill("react").join(" ");
    const chunks = chunkText(sampleText, 50, 10);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0]).toHaveProperty("content");
    expect(chunks[0]).toHaveProperty("chunkIndex", 0);
    expect(chunks[1]).toHaveProperty("chunkIndex", 1);
  });

  test("ranks chunks by keyword relevance and ignores stop words and punctuation", () => {
    const chunks = [
      {
        content: "Node.js is a JavaScript runtime built on Chrome V8.",
        chunkIndex: 0,
      },
      {
        content: "MongoDB stores data in flexible JSON-like documents.",
        chunkIndex: 1,
      },
      {
        content: "React uses components and hooks for building UI.",
        chunkIndex: 2,
      },
    ];

    const results = findRelevantChunks(
      chunks,
      "How does MongoDB store documents?",
      2,
    );

    expect(results.length).toBe(1);
    expect(results[0].chunkIndex).toBe(1);
    expect(results[0].score).toBe(3);
  });

  test("returns an empty array when no keywords match", () => {
    const chunks = [
      { content: "Express is a web framework for Node.js.", chunkIndex: 0 },
    ];

    const results = findRelevantChunks(chunks, "What is Python?", 3);

    expect(results).toEqual([]);
  });
});
