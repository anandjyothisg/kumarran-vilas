// Lightweight retrieval for the Rani RAG pipeline.
//
// The knowledge base is small (a handful of short documents about one
// small business), so a full vector database and embedding API would be
// overkill and add an extra paid dependency. Instead we score documents by
// weighted keyword overlap against the user's message — simple, free, and
// fast enough to run on every request.

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'what',
  'when', 'where', 'who', 'how', 'why', 'to', 'of', 'in', 'on', 'for', 'and',
  'or', 'i', 'you', 'me', 'my', 'your', 'it', 'this', 'that', 'can', 'have',
  'has', 'about', 'please', 'tell', 'know', 'want', 'need',
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

function scoreDocument(queryTokens, doc) {
  const contentTokens = tokenize(doc.title + ' ' + doc.content);
  const contentSet = new Set(contentTokens);
  const keywordSet = new Set(doc.keywords.map((k) => k.toLowerCase()));

  let score = 0;
  for (const token of queryTokens) {
    if (keywordSet.has(token)) score += 3; // explicit keyword match, strongest signal
    if (contentSet.has(token)) score += 1;
  }
  return score;
}

/**
 * Returns the top-k knowledge base documents most relevant to the query.
 * Falls back to an empty array if nothing scores above zero — callers
 * should still include core/always-on context separately.
 */
export function retrieveRelevant(knowledgeBase, query, k = 3) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  return knowledgeBase
    .map((doc) => ({ doc, score: scoreDocument(queryTokens, doc) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ doc }) => doc);
}
