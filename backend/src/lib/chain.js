import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { getPineconeStore } from "./vectorstore.js";
import { SYSTEM_PROMPT } from "./prompts.js";
import { formatHistory } from "./memory.js";

// const llm = new ChatGoogleGenerativeAI({
//   apiKey: process.env.GOOGLE_API_KEY,
//   model: "gemini-2.0-flash-lite",
//   maxOutputTokens: 1024,
//   streaming: true,
// });

const llm = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  maxOutputTokens: 1024,
  streaming: true,
});

const formatDocs = (docs) => {
  return docs.map((doc) => doc.pageContent).join("\n\n");
};

export const runChain = async (question, namespace, history) => {
  const vectorStore = await getPineconeStore(namespace);
  const retriever = vectorStore.asRetriever({ k: 4 });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_PROMPT + "\n\nContext:\n{context}"],
    new MessagesPlaceholder("chat_history"),
    ["user", "{input}"],
  ]);

  const chain = RunnableSequence.from([
    {
      context: async (input) => {
        const docs = await retriever.invoke(input.input);
        return formatDocs(docs);
      },
      input: (input) => input.input,
      chat_history: () => formatHistory(history),
    },
    prompt,
    llm,
    new StringOutputParser(),
  ]);

  return chain;
};
