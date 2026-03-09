"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FileDropzone from "@/components/upload/FileDropzone";
import ProcessingSteps from "@/components/upload/ProcessingSteps";
import { ingestDocument } from "@/lib/api";

type UploadState = "idle" | "processing" | "done" | "error";

export default function UploadPage() {
  const router = useRouter();
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState<string>("");
  const [chunkCount, setChunkCount] = useState<number>(0);
  const [error, setError] = useState<string>("");

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError("");
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploadState("processing");
    setCurrentStep("parsing");

    try {
      // Simulate step progression
      setCurrentStep("parsing");
      await new Promise((r) => setTimeout(r, 800));

      setCurrentStep("chunking");
      await new Promise((r) => setTimeout(r, 600));

      setCurrentStep("embedding");

      const result = await ingestDocument(selectedFile);

      setCurrentStep("storing");
      await new Promise((r) => setTimeout(r, 500));

      setChunkCount(result.chunkCount);
      setCurrentStep("done");
      setUploadState("done");

      // Redirect to chat after short delay
      setTimeout(() => {
        router.push(
          `/chat?docId=${result.docId}&fileName=${encodeURIComponent(result.fileName)}`
        );
      }, 1500);
    } catch (err: unknown) {
      setUploadState("error");
      setCurrentStep("error");
      setError(err instanceof Error ? err.message : "Failed to process document.");
    }
  };

  const handleReset = () => {
    setUploadState("idle");
    setSelectedFile(null);
    setCurrentStep("");
    setError("");
    setChunkCount(0);
  };

  return (
    <main className="min-h-screen grid-bg relative overflow-hidden">
      {/* Background glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(14,165,233,0.3) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-8 py-6 flex items-center justify-between border-b border-[rgba(56,189,248,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center glow-accent">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg text-text-primary tracking-tight">
              Docu<span className="text-brand-400">Mind</span>
            </span>
          </div>

          {/* Steps indicator */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center text-xs font-bold text-white">1</div>
              <span className="text-sm text-brand-400 font-medium">Upload</span>
            </div>
            <div className="w-8 h-px bg-[rgba(56,189,248,0.2)]" />
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-dark-600 border border-[rgba(56,189,248,0.2)] flex items-center justify-center text-xs font-bold text-text-muted">2</div>
              <span className="text-sm text-text-muted font-medium">Chat</span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-xl">

            {/* Title */}
            <div className="mb-10 animate-fade-up">
              <p className="font-mono text-brand-400 text-sm tracking-widest uppercase mb-3">
                Step 1 of 2
              </p>
              <h1 className="font-display text-4xl font-bold text-text-primary leading-tight mb-3">
                Upload your<br />
                <span className="text-brand-400 glow-text">document</span>
              </h1>
              <p className="text-text-secondary text-base leading-relaxed">
                Upload a PDF, DOCX, or TXT file and start chatting with it using AI.
                Supports English, Hindi, and Hinglish.
              </p>
            </div>

            {/* Upload card */}
            <div
              className="rounded-2xl border border-[rgba(56,189,248,0.1)] p-6 animate-fade-up"
              style={{
                background: "rgba(13, 20, 33, 0.8)",
                backdropFilter: "blur(20px)",
                animationDelay: "0.1s",
              }}
            >
              {uploadState === "idle" && (
                <>
                  <FileDropzone
                    onFileSelect={handleFileSelect}
                    disabled={false}
                  />

                  {/* Selected file preview */}
                  {selectedFile && (
                    <div className="mt-4 p-4 rounded-xl bg-dark-600 border border-[rgba(56,189,248,0.12)] flex items-center gap-3 animate-fade-in">
                      <div className="w-10 h-10 rounded-lg bg-brand-400/15 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">{selectedFile.name}</p>
                        <p className="text-xs text-text-muted">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button onClick={() => setSelectedFile(null)} className="text-text-muted hover:text-red-400 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {/* Upload button */}
                  <button
                    onClick={handleUpload}
                    disabled={!selectedFile}
                    className={`
                      mt-4 w-full py-3.5 rounded-xl font-display font-semibold text-sm
                      transition-all duration-300 flex items-center justify-center gap-2
                      ${selectedFile
                        ? "bg-brand-500 hover:bg-brand-600 text-white glow-accent hover:scale-[1.01]"
                        : "bg-dark-600 text-text-muted cursor-not-allowed"
                      }
                    `}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Process Document
                  </button>
                </>
              )}

              {/* Processing state */}
              {(uploadState === "processing" || uploadState === "error") && (
                <div>
                  <div className="flex items-center gap-3 mb-6 p-3 rounded-xl bg-dark-600 border border-[rgba(56,189,248,0.1)]">
                    <div className="w-8 h-8 rounded-lg bg-brand-400/15 flex items-center justify-center">
                      <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                    </div>
                    <span className="text-sm text-text-primary font-medium truncate">{selectedFile?.name}</span>
                  </div>
                  <ProcessingSteps currentStep={currentStep} chunkCount={chunkCount} error={error} />
                  {uploadState === "error" && (
                    <button onClick={handleReset} className="mt-4 w-full py-3 rounded-xl border border-[rgba(56,189,248,0.2)] text-text-secondary text-sm hover:border-brand-400/50 transition-colors">
                      Try Again
                    </button>
                  )}
                </div>
              )}

              {/* Done state */}
              {uploadState === "done" && (
                <div className="text-center py-6 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="font-display text-xl font-bold text-text-primary mb-1">Document Ready!</p>
                  <p className="text-text-secondary text-sm">{chunkCount} chunks processed — redirecting to chat...</p>
                  <div className="mt-4 h-1 w-full bg-dark-600 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full animate-pulse" style={{ width: "80%" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Footer note */}
            <p className="text-center text-text-muted text-xs mt-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
              Supports English, Hindi & Hinglish queries • Powered by Google Gemini + Pinecone
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
