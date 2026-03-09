"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";
import { streamChat, ChatMessage } from "@/lib/api";

interface Message {
  id: string;
  role: "human" | "ai";
  content: string;
  isStreaming?: boolean;
}

function ChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const docId = searchParams.get("docId") || "";
  const fileName = searchParams.get("fileName") || "Document";

  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect if no docId
  useEffect(() => {
    if (!docId) router.push("/upload");
  }, [docId, router]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Welcome message
  useEffect(() => {
    if (docId) {
      setMessages([{
        id: "welcome",
        role: "ai",
        content: `Hello! I've processed **${decodeURIComponent(fileName)}** and I'm ready to answer your questions.\n\nYou can ask me in English, Hindi, or Hinglish. What would you like to know?`,
      }]);
    }
  }, [docId, fileName]);

  const sendMessage = async (userMessage: string) => {
    if (isLoading) return;

    const userMsgId = Date.now().toString();
    const aiMsgId = (Date.now() + 1).toString();

    // Add user message
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "human", content: userMessage },
      { id: aiMsgId, role: "ai", content: "", isStreaming: true },
    ]);

    setIsLoading(true);
    let fullResponse = "";

    try {
      await streamChat(
        userMessage,
        docId,
        history,
        (chunk) => {
          fullResponse += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId
                ? { ...msg, content: fullResponse, isStreaming: true }
                : msg
            )
          );
        }
      );

      // Mark streaming done
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? { ...msg, isStreaming: false }
            : msg
        )
      );

      // Update history — keep last 6 messages
      setHistory((prev) => [
        ...prev,
        { role: "human", content: userMessage },
        { role: "ai", content: fullResponse },
      ].slice(-6));

    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? { ...msg, content: "Sorry, something went wrong. Please try again.", isStreaming: false }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleElaborate = (messageContent: string) => {
    sendMessage(`Please explain in more detail: ${messageContent.slice(0, 100)}...`);
  };

  const handleNewDocument = () => {
    router.push("/upload");
  };

  return (
    <main className="h-screen flex flex-col grid-bg relative overflow-hidden">
      {/* Background glow */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(14,165,233,0.4) 0%, transparent 70%)" }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4
        border-b border-[rgba(56,189,248,0.08)]"
        style={{ background: "rgba(8, 12, 20, 0.95)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-display font-bold text-base text-text-primary">
              Docu<span className="text-brand-400">Mind</span>
            </span>
          </div>

          <div className="w-px h-5 bg-[rgba(56,189,248,0.15)]" />

          {/* Document badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg
            bg-dark-700 border border-[rgba(56,189,248,0.12)]"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-text-secondary font-medium truncate max-w-[200px]">
              {decodeURIComponent(fileName)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* History count */}
          {history.length > 0 && (
            <div className="px-2.5 py-1 rounded-lg bg-dark-700 border border-[rgba(56,189,248,0.1)]">
              <span className="text-xs text-text-muted font-mono">
                {history.length / 2} exchange{history.length > 2 ? "s" : ""}
              </span>
            </div>
          )}

          <button
            onClick={handleNewDocument}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              text-text-secondary border border-[rgba(56,189,248,0.12)] hover:border-brand-400/40
              hover:text-brand-400 transition-all duration-200"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Document
          </button>
        </div>
      </header>

      {/* Messages area */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, index) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              isStreaming={msg.isStreaming}
              onElaborate={
                msg.role === "ai" && !msg.isStreaming && index === messages.length - 1
                  ? () => handleElaborate(msg.content)
                  : undefined
              }
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat input */}
      <div className="relative z-10 max-w-3xl mx-auto w-full">
        <ChatInput
          onSend={sendMessage}
          disabled={isLoading}
          placeholder="Ask anything about your document... (English, Hindi, Hinglish)"
        />
      </div>

      {/* Bottom hint */}
      <div className="relative z-10 text-center py-2 pb-3">
        <p className="text-xs text-text-muted">
          Press <kbd className="px-1.5 py-0.5 rounded bg-dark-600 border border-[rgba(56,189,248,0.1)] font-mono text-[10px]">Enter</kbd> to send •{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-dark-600 border border-[rgba(56,189,248,0.1)] font-mono text-[10px]">Shift+Enter</kbd> for new line
        </p>
      </div>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center bg-dark-900">
        <div className="flex items-center gap-3 text-text-secondary">
          <div className="w-5 h-5 rounded-full border-2 border-brand-400 border-t-transparent animate-spin" />
          Loading...
        </div>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
