# DocuMind — AI Document Chat (RAG Application)

> Chat with your documents in **English, Hindi & Hinglish** using Google Gemini, LangChain.js and Pinecone vector search.

![DocuMind Banner](https://img.shields.io/badge/DocuMind-AI%20Document%20Chat-0ea5e9?style=for-the-badge&logo=google&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16.x-black?style=flat-square&logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-22.x-green?style=flat-square&logo=node.js)
![LangChain](https://img.shields.io/badge/LangChain.js-1.x-blue?style=flat-square)
![Pinecone](https://img.shields.io/badge/Pinecone-Vector%20DB-purple?style=flat-square)
![Google Gemini](https://img.shields.io/badge/Google-Gemini%20AI-orange?style=flat-square&logo=google)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

---

## 📌 Overview

**DocuMind** is a full-stack AI-powered document chat application built on a **Retrieval-Augmented Generation (RAG)** pipeline. Users can upload documents and instantly start chatting with them using natural language — in English, Hindi, or Hinglish.

The app uses **Google Gemini** for LLM responses and embeddings, **Pinecone** as the vector database for semantic search, and **LangChain.js** to orchestrate the entire RAG pipeline.

---

## ✨ Features

- 📄 **Document Upload** — Supports PDF, DOCX, and TXT files (up to 10MB)
- 🤖 **AI-Powered Chat** — Ask questions and get answers grounded strictly in your document
- 🌐 **Multilingual Support** — Ask questions in English, Hindi, or Hinglish
- 🚫 **Anti-Hallucination** — 2-layer guard system prevents fabricated answers
- 🧠 **Conversation Memory** — Sliding window memory keeps last 6 messages for context
- ✂️ **Concise Answers** — Short answers by default, explain more on demand
- ⚡ **Streaming Responses** — Real-time token-by-token response like ChatGPT
- 🪜 **Step-wise UX** — Clean upload → processing → chat flow

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                │
│   Upload Page  ──────────────────►  Chat Page        │
│   (Step 1)                          (Step 2)         │
└──────────────┬──────────────────────────┬────────────┘
               │ POST /api/ingest          │ POST /api/chat
               ▼                          ▼
┌─────────────────────────────────────────────────────┐
│                  BACKEND (Node.js + Express)         │
│                                                      │
│  INGESTION PIPELINE          CHAT PIPELINE           │
│  ─────────────────           ───────────────         │
│  File Upload (Multer)        Detect Language         │
│       │                           │                  │
│  Parse Document                   │                  │
│  (pdf-parse/mammoth)        Translate Query          │
│       │                     (if non-English)         │
│  Chunk Text                       │                  │
│  (LangChain Splitter)       Embed Query              │
│       │                           │                  │
│  Embed Chunks               Pinecone Search          │
│  (Gemini Embedding)               │                  │
│       │                     Relevance Check          │
│  Pinecone Upsert            (Score Threshold)        │
│       │                           │                  │
│  Return docId               Build Prompt             │
│                             (System + History        │
│                              + Chunks + Query)       │
│                                   │                  │
│                             Gemini LLM               │
│                                   │                  │
│                             Stream Response          │
└─────────────────────────────────────────────────────┘
               │                          │
               ▼                          ▼
┌──────────────────┐          ┌───────────────────────┐
│     PINECONE     │          │    GOOGLE GEMINI API   │
│  Vector Database │          │  gemini-embedding-001  │
│  (3072 dims)     │          │  gemini-2.5-flash      │
│  cosine metric   │          │                        │
└──────────────────┘          └───────────────────────┘
```

---

## 🛡️ Anti-Hallucination System

DocuMind uses a **2-layer guard** to ensure answers are always grounded in document content:

| Layer | Method | Action |
|---|---|---|
| **Layer 1** | Pinecone similarity score threshold (< 0.70) | Block response immediately |
| **Layer 2** | Strict system prompt grounding | LLM instructed to only use provided context |

If neither layer finds relevant content, the user receives:
> *"I couldn't find relevant information in your document for this question."*

---

## 🌐 Multilingual Query Flow

```
User asks in Hindi: "यह दस्तावेज़ किस बारे में है?"
        │
        ▼
Detect Language (Gemini) → "hindi"
        │
        ▼
Translate to English → "What is this document about?"
        │
        ▼
Embed English query → Pinecone search
        │
        ▼
Pass ORIGINAL Hindi query to Gemini
        │
        ▼
Gemini responds in Hindi ✅
```

---

## 🧰 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| LangChain.js | RAG pipeline orchestration |
| Google Gemini (`gemini-2.5-flash`) | LLM for answer generation |
| Google Gemini (`gemini-embedding-001`) | Vector embeddings (3072 dims) |
| Pinecone | Vector database for semantic search |
| Multer | File upload handling |
| pdf-parse | PDF text extraction |
| Mammoth | DOCX text extraction |
| uuid | Unique document namespace generation |

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| Tailwind CSS | Styling |
| TypeScript | Type safety |
| Fetch API | Streaming chat responses |

---

## 📁 Project Structure

```
documind/
├── backend/
│   ├── src/
│   │   ├── index.js                    # Express server entry
│   │   ├── routes/
│   │   │   ├── ingest.js               # POST /api/ingest
│   │   │   └── chat.js                 # POST /api/chat
│   │   └── lib/
│   │       ├── embeddings.js           # Google embeddings setup
│   │       ├── vectorstore.js          # Pinecone store + query
│   │       ├── splitter.js             # Text chunking config
│   │       ├── loader.js               # PDF/DOCX/TXT parser
│   │       ├── prompts.js              # System prompt
│   │       ├── memory.js               # Sliding window history
│   │       ├── chain.js                # RAG chain (RunnableSequence)
│   │       ├── multilingual/
│   │       │   ├── detectLanguage.js   # Language detection
│   │       │   └── translateQuery.js   # Query translation
│   │       └── guards/
│   │           └── relevanceCheck.js   # Score threshold guard
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Redirects to /upload
│   │   ├── upload/
│   │   │   └── page.tsx                # Step 1: Upload UI
│   │   └── chat/
│   │       └── page.tsx                # Step 2: Chat UI
│   ├── components/
│   │   ├── upload/
│   │   │   ├── FileDropzone.tsx
│   │   │   └── ProcessingSteps.tsx
│   │   └── chat/
│   │       ├── MessageBubble.tsx
│   │       └── ChatInput.tsx
│   ├── lib/
│   │   └── api.ts                      # API helper functions
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v22+
- Google AI Studio API Key — [aistudio.google.com](https://aistudio.google.com)
- Pinecone Account — [app.pinecone.io](https://app.pinecone.io)

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/eralfaiz/documind.git
cd documind
```

---

### 2️⃣ Pinecone Index Setup

1. Go to [app.pinecone.io](https://app.pinecone.io)
2. Create a new index with these settings:

```
Index Name:   documind
Dimensions:   3072
Metric:       cosine
Type:         Dense (Serverless)
Cloud:        AWS
Region:       us-east-1
```

---

### 3️⃣ Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```env
GOOGLE_API_KEY=your_google_api_key_for_embeddings
GEMINI_API_KEY=your_google_api_key_for_llm
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=documind
PORT=5000
```

Start the backend:

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

---

### 4️⃣ Frontend Setup

```bash
cd frontend
npm install
```

Create `.env.local` file:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on: `http://localhost:3000`

---

## 📡 API Reference

### POST `/api/ingest`
Upload and process a document.

**Request:** `multipart/form-data`
| Field | Type | Description |
|---|---|---|
| `file` | File | PDF, DOCX, or TXT (max 10MB) |

**Response:**
```json
{
  "success": true,
  "docId": "f9035369-e8d9-44c2-a7fe-0df1b86a833e",
  "fileName": "document.pdf",
  "chunkCount": 42
}
```

---

### POST `/api/chat`
Chat with an uploaded document.

**Request:** `application/json`
```json
{
  "message": "What is this document about?",
  "docId": "f9035369-e8d9-44c2-a7fe-0df1b86a833e",
  "history": [
    { "role": "human", "content": "Previous question" },
    { "role": "ai", "content": "Previous answer" }
  ]
}
```

**Response:** Streamed plain text (`text/plain`)

---

## 🔑 Environment Variables

### Backend
| Variable | Description |
|---|---|
| `GOOGLE_API_KEY` | Google API key for embeddings |
| `GEMINI_API_KEY` | Google API key for LLM (Gemini) |
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX_NAME` | Pinecone index name (default: `documind`) |
| `PORT` | Server port (default: `5000`) |

### Frontend
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_BACKEND_URL` | Backend server URL |

---

## 💡 Usage Tips

- Use **separate Google API keys** for embeddings and LLM to maximize free tier quota
- For large documents (500+ chunks), batching is handled automatically with a 1s delay between batches
- **Conversation history** is maintained on the frontend (last 6 messages sent per request)
- The **"Explain in detail"** button triggers a follow-up elaboration request

---

## 🗺️ Roadmap

- [ ] User authentication (per-user document namespaces)
- [ ] Multiple document support (query across docs)
- [ ] Document management (list + delete)
- [ ] Source chunk highlighting in responses
- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Railway

---

## 📄 License

This project is licensed under the **MIT License**.

---

> Built with ❤️ using Google Gemini, LangChain.js, Pinecone, Next.js & Node.js
