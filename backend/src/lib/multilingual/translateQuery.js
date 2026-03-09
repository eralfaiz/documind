import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage } from "@langchain/core/messages";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 200,
});

// Translates any language to English ONLY for Pinecone retrieval
// Original query is still passed to Gemini so it responds in user's language
export const translateToEnglish = async (text) => {
  const response = await model.invoke([
    new HumanMessage(
      `Translate the following text to English. Reply with ONLY the translated text, no explanation.\n\nText: "${text}"`,
    ),
  ]);
  return response.content.toString().trim();
};
