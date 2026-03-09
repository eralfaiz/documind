const RELEVANCE_THRESHOLD = 0.7;

export const isRelevant = (results) => {
  if (!results || results.length === 0) return false;
  const topScore = results[0][1];
  console.log("🔍 Top relevance score:", topScore);
  return topScore >= RELEVANCE_THRESHOLD;
};

export const LOW_RELEVANCE_MESSAGE =
  "I couldn't find relevant information in your document for this question. Please ask something related to the uploaded content.";
