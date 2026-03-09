"use client";

interface MessageBubbleProps {
  role: "human" | "ai";
  content: string;
  isStreaming?: boolean;
  onElaborate?: () => void;
}

export default function MessageBubble({ role, content, isStreaming, onElaborate }: MessageBubbleProps) {
  const isHuman = role === "human";

  return (
    <div className={`flex gap-3 animate-fade-up ${isHuman ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
        ${isHuman
          ? "bg-brand-500 text-white"
          : "bg-dark-600 border border-[rgba(56,189,248,0.2)] text-brand-400"
        }
      `}>
        {isHuman ? "U" : "AI"}
      </div>

      {/* Bubble */}
      <div className={`max-w-[78%] ${isHuman ? "items-end" : "items-start"} flex flex-col gap-2`}>
        <div className={`
          px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isHuman
            ? "bg-brand-500 text-white rounded-tr-sm"
            : "bg-dark-700 border border-[rgba(56,189,248,0.1)] text-text-primary rounded-tl-sm"
          }
        `}>
          {/* Typing animation */}
          {isStreaming && !content && (
            <div className="flex items-center gap-1 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-400 typing-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-brand-400 typing-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-brand-400 typing-dot" />
            </div>
          )}

          {content && (
            <p className="whitespace-pre-wrap break-words">{content}</p>
          )}

          {/* Streaming cursor */}
          {isStreaming && content && (
            <span className="inline-block w-0.5 h-4 bg-brand-400 ml-0.5 animate-pulse align-middle" />
          )}
        </div>

        {/* Elaborate button — only for AI messages that are done */}
        {!isHuman && !isStreaming && content && onElaborate && (
          <button
            onClick={onElaborate}
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-brand-400
              transition-colors duration-200 group"
          >
            <svg className="w-3 h-3 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            Explain in detail
          </button>
        )}
      </div>
    </div>
  );
}
