"use client";

import { useState, useRef, useEffect } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
    }
  }, [value]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-end gap-3 p-4 border-t border-[rgba(56,189,248,0.08)]"
      style={{ background: "rgba(8, 12, 20, 0.95)", backdropFilter: "blur(20px)" }}
    >
      <div className={`
        flex-1 flex items-end gap-2 rounded-2xl border px-4 py-3 transition-all duration-200
        ${disabled
          ? "border-[rgba(56,189,248,0.06)] bg-dark-800"
          : "border-[rgba(56,189,248,0.15)] bg-dark-700 focus-within:border-brand-400/50 focus-within:bg-dark-600"
        }
      `}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder || "Ask a question about your document... (English, Hindi, Hinglish)"}
          rows={1}
          className="flex-1 bg-transparent text-text-primary text-sm resize-none outline-none
            placeholder:text-text-muted leading-relaxed min-h-[24px] max-h-[120px]
            disabled:cursor-not-allowed"
        />
      </div>

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className={`
          flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center
          transition-all duration-200
          ${!disabled && value.trim()
            ? "bg-brand-500 hover:bg-brand-600 text-white glow-accent hover:scale-105"
            : "bg-dark-600 text-text-muted cursor-not-allowed"
          }
        `}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
      </button>
    </div>
  );
}
