const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export interface IngestResponse {
  success: boolean;
  docId: string;
  fileName: string;
  chunkCount: number;
  error?: string;
}

export interface ChatMessage {
  role: "human" | "ai";
  content: string;
}

export const ingestDocument = async (
  file: File,
  onProgress?: (step: string) => void
): Promise<IngestResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  onProgress?.("parsing");

  const response = await fetch(`${BACKEND_URL}/api/ingest`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to process document.");
  }

  onProgress?.("done");
  return data;
};

export const streamChat = async (
  message: string,
  docId: string,
  history: ChatMessage[],
  onChunk: (chunk: string) => void
): Promise<string> => {
  const response = await fetch(`${BACKEND_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, docId, history }),
  });

  // Handle non-streaming JSON response (e.g. LOW_RELEVANCE_MESSAGE)
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await response.json();
    const answer = data.answer || data.error || "Something went wrong.";
    onChunk(answer);
    return answer;
  }

  // Handle streaming response
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullResponse = "";

  if (!reader) throw new Error("No response stream");

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    fullResponse += chunk;
    onChunk(chunk);
  }

  return fullResponse;
};
