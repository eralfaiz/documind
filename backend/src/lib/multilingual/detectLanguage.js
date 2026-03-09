import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage } from "@langchain/core/messages";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 10,
});

// Returns: "english" | "hindi" | "hinglish" | "other"
export const detectLanguage = async (text) => {
  const response = await model.invoke([
    new HumanMessage(
      `Detect the language of this text. Reply with ONLY one word from these options: english / hindi / hinglish / other\n\nText: "${text}"`,
    ),
  ]);
  return response.content.toString().trim().toLowerCase();
};
