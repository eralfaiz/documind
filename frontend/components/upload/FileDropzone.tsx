"use client";

import { useState, useCallback, useRef } from "react";

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = [".pdf", ".docx", ".txt"];
const ACCEPTED_MIME = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

export default function FileDropzone({ onFileSelect, disabled }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_TYPES.includes(ext)) {
      setError("Only PDF, DOCX, and TXT files are supported.");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleFile = useCallback((file: File) => {
    if (validateFile(file)) {
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative w-full rounded-2xl border-2 border-dashed p-12 text-center
          transition-all duration-300 cursor-pointer group
          ${isDragging
            ? "border-brand-400 bg-brand-400/10 scale-[1.01]"
            : "border-[rgba(56,189,248,0.2)] hover:border-brand-400/50 hover:bg-brand-400/5"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        `}
        style={{
          background: isDragging
            ? "rgba(14, 165, 233, 0.08)"
            : "rgba(17, 28, 45, 0.6)",
        }}
      >
        {/* Animated border glow when dragging */}
        {isDragging && (
          <div className="absolute inset-0 rounded-2xl glow-accent pointer-events-none" />
        )}

        {/* Icon */}
        <div className={`
          mx-auto mb-6 w-20 h-20 rounded-2xl flex items-center justify-center
          transition-all duration-300
          ${isDragging ? "bg-brand-400/20 scale-110" : "bg-dark-600 group-hover:bg-brand-400/10"}
        `}>
          <svg
            className={`w-9 h-9 transition-colors duration-300 ${isDragging ? "text-brand-400" : "text-text-secondary group-hover:text-brand-400"}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
        </div>

        {/* Text */}
        <p className="font-display text-xl font-semibold text-text-primary mb-2">
          {isDragging ? "Drop your file here" : "Drag & drop your document"}
        </p>
        <p className="text-text-secondary text-sm mb-6">
          or click to browse from your computer
        </p>

        {/* Supported formats */}
        <div className="flex items-center justify-center gap-2">
          {ACCEPTED_TYPES.map((type) => (
            <span
              key={type}
              className="px-3 py-1 rounded-full text-xs font-mono font-medium
                bg-dark-500 text-text-secondary border border-[rgba(56,189,248,0.1)]"
            >
              {type.toUpperCase()}
            </span>
          ))}
          <span className="text-text-muted text-xs ml-1">up to 10MB</span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-400 text-sm animate-fade-in">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}
