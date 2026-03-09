import express from "express";
import { runChain } from "../lib/chain.js";
import { queryVectorStore } from "../lib/vectorstore.js";
import {
  isRelevant,
  LOW_RELEVANCE_MESSAGE,
} from "../lib/guards/relevanceCheck.js";
import { detectLanguage } from "../lib/multilingual/detectLanguage.js";
import { translateToEnglish } from "../lib/multilingual/translateQuery.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { message, docId, history } = req.body;

    // Step 1 — Validate inputs
    if (!message || !docId) {
      return res.status(400).json({ error: "message and docId are required." });
    }

    console.log("1️⃣ Message received:", message);
    console.log("2️⃣ DocId:", docId);

    // Step 2 — Detect language of user message
    //const language = await detectLanguage(message);
    //console.log(`🌐 Detected language: ${language}`);

    // Step 3 — Translate to English for retrieval if non-English
    let retrievalQuery = message;
    // if (language !== "english") {
    //   retrievalQuery = await translateToEnglish(message);
    //   console.log(`🔄 Translated for retrieval: ${retrievalQuery}`);
    // }

    console.log("3️⃣ Querying Pinecone...");

    // Step 4 — Check relevance via Pinecone similarity score (anti-hallucination Layer 1)
    const results = await queryVectorStore(retrievalQuery, docId, 4);

    console.log("4️⃣ Results count:", results.length);
    console.log("5️⃣ Top score:", results[0]?.[1]);
    console.log("6️⃣ Second score:", results[1]?.[1]);
    console.log(
      "7️⃣ All scores:",
      results.map((r) => r[1]),
    );

    if (!isRelevant(results)) {
      console.log("⚠️ Blocked — score too low");
      return res.status(200).json({ answer: LOW_RELEVANCE_MESSAGE });
    }

    // Step 5 — Build and run RAG chain
    console.log("8️⃣ Relevance passed — building chain...");
    const chain = await runChain(message, docId, history || []);

    // Step 6 — Stream response back to client
    console.log("9️⃣ Streaming response...");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");

    const stream = await chain.stream({ input: message });

    for await (const chunk of stream) {
      res.write(chunk);
    }

    res.end();
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({
      error:
        error.message || "Failed to process your message. Please try again.",
    });
  }
});

export default router;
