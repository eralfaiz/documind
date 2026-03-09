import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import { loadDocument } from "../lib/loader.js";
import { splitter } from "../lib/splitter.js";
import { getPineconeStore } from "../lib/vectorstore.js";

const router = express.Router();

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".docx", ".txt"];
    const ext = "." + file.originalname.split(".").pop().toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Please upload PDF, DOCX, or TXT."));
    }
  },
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const { originalname, buffer } = req.file;
    console.log(`📄 Processing: ${originalname}`);

    const docs = await loadDocument(originalname, buffer);
    console.log(`✅ Parsed: ${originalname}`);

    const chunks = await splitter.splitDocuments(docs);
    console.log(`✅ Chunked: ${chunks.length} chunks`);

    if (chunks.length === 0) {
      return res.status(400).json({ error: "Document appears to be empty." });
    }

    const docId = uuidv4();
    const vectorStore = await getPineconeStore(docId);

    // Batch upsert to Pinecone
    const BATCH_SIZE = 20;
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      await vectorStore.addDocuments(batch);
      console.log(
        `✅ Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(chunks.length / BATCH_SIZE)} uploaded`,
      );
      await delay(1000);
    }

    console.log(`✅ Stored in Pinecone — namespace: ${docId}`);

    return res.status(200).json({
      success: true,
      docId,
      fileName: originalname,
      chunkCount: chunks.length,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    return res.status(500).json({
      error: error.message || "Failed to process document.",
    });
  }
});

export default router;
