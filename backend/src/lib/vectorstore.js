import "dotenv/config";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

export const getPineconeStore = async (namespace) => {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_DOCUMENT,
  });
  const index = pinecone.Index(process.env.PINECONE_INDEX_NAME);
  return await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex: index,
    namespace,
  });
};

export const queryVectorStore = async (query, namespace, topK = 4) => {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_QUERY,
  });
  const index = pinecone.Index(process.env.PINECONE_INDEX_NAME);
  const store = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex: index,
    namespace,
  });
  return await store.similaritySearchWithScore(query, topK);
};
