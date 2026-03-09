# DocuMind Frontend

Next.js 15 frontend for the DocuMind AI Document Chat application.

## Setup

```bash
npm install
npm run dev
```

## Environment Variables

Create `.env.local` with:

```
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

## Features

- 📄 Drag & drop file upload (PDF, DOCX, TXT)
- ⚙️ Live processing steps UI
- 💬 Real-time streaming chat
- 🧠 Conversation history (last 6 messages)
- 🌐 English, Hindi & Hinglish support
- 🔒 Anti-hallucination guard
- 📱 Responsive design

## Pages

- `/upload` — Step 1: Upload document
- `/chat?docId=xxx&fileName=yyy` — Step 2: Chat with document
