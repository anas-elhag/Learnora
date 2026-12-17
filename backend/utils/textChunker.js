export const chunkText = (text, chunkSize = 500, overlap = 50) => {
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return [];
  }

  const safeChunkSize = Math.max(1, Number(chunkSize) || 500);
  const safeOverlap = Math.min(
    Math.max(0, Number(overlap) || 0),
    safeChunkSize - 1,
  );

  const cleanedText = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();

  const paragraphs = cleanedText
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  const chunks = [];
  let currentChunk = [];
  let currentWordCount = 0;
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const paragraphWords = paragraph.trim().split(/\s+/);
    const paragraphWordCount = paragraphWords.length;

    if (paragraphWordCount > safeChunkSize) {
      if (currentChunk.length > 0) {
        chunks.push({
          content: currentChunk.join("\n\n"),
          chunkIndex: chunkIndex++,
          pageNumber: 0,
        });
        currentChunk = [];
        currentWordCount = 0;
      }

      for (
        let i = 0;
        i < paragraphWords.length;
        i += safeChunkSize - safeOverlap
      ) {
        const chunkWords = paragraphWords.slice(i, i + safeChunkSize);

        chunks.push({
          content: chunkWords.join(" "),
          chunkIndex: chunkIndex++,
          pageNumber: 0,
        });

        if (i + safeChunkSize >= paragraphWords.length) break;
      }
      continue;
    }

    if (
      currentWordCount + paragraphWordCount > safeChunkSize &&
      currentChunk.length > 0
    ) {
      chunks.push({
        content: currentChunk.join("\n\n"),
        chunkIndex: chunkIndex++,
        pageNumber: 0,
      });

      const prevWords = currentChunk.join(" ").split(/\s+/);
      const overlapText = prevWords
        .slice(-Math.min(safeOverlap, prevWords.length))
        .join(" ");

      currentChunk = overlapText
        ? [overlapText, paragraph.trim()]
        : [paragraph.trim()];

      currentWordCount =
        (overlapText ? overlapText.split(/\s+/).length : 0) +
        paragraphWordCount;
    } else {
      currentChunk.push(paragraph.trim());
      currentWordCount += paragraphWordCount;
    }
  }

  if (currentChunk.length > 0) {
    chunks.push({
      content: currentChunk.join("\n\n"),
      chunkIndex: chunkIndex++,
      pageNumber: 0,
    });
  }

  return chunks;
};

export const findRelevantChunks = (chunks, query, maxChunks = 3) => {
  if (!chunks || chunks.length === 0 || !query || typeof query !== "string") {
    return [];
  }

  const stopWords = new Set([
    "the",
    "is",
    "at",
    "which",
    "on",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "with",
    "to",
    "for",
    "of",
    "as",
    "by",
    "this",
    "that",
    "it",
    "how",
    "what",
    "why",
    "when",
    "where",
    "who",
    "are",
    "was",
    "were",
  ]);

  const queryWords = query
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter((word) => word.length > 1 && !stopWords.has(word));

  if (queryWords.length === 0) {
    return [];
  }

  const scoredChunks = chunks.map((chunk) => {
    const plainChunk =
      typeof chunk.toObject === "function" ? chunk.toObject() : chunk;
    const text = (plainChunk.content || "").toLowerCase();
    let score = 0;

    for (const word of queryWords) {
      if (text.includes(word)) {
        score += 1;
      }
    }

    return { ...plainChunk, score };
  });

  return scoredChunks
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxChunks);
};
