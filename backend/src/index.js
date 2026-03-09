import "dotenv/config";
import express from "express";
import cors from "cors";
import ingestRouter from "./routes/ingest.js";
import chatRouter from "./routes/chat.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.use("/api/ingest", ingestRouter);
app.use("/api/chat", chatRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
