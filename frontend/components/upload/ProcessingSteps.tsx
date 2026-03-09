"use client";

interface Step {
  id: string;
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { id: "parsing", label: "Parsing document", description: "Extracting text content" },
  { id: "chunking", label: "Chunking text", description: "Splitting into segments" },
  { id: "embedding", label: "Generating embeddings", description: "Creating vector representations" },
  { id: "storing", label: "Storing in database", description: "Saving to Pinecone" },
];

type StepStatus = "pending" | "active" | "done" | "error";

interface ProcessingStepsProps {
  currentStep: string;
  chunkCount?: number;
  error?: string;
}

const getStepStatus = (stepId: string, currentStep: string): StepStatus => {
  const stepOrder = STEPS.map((s) => s.id);
  const currentIndex = stepOrder.indexOf(currentStep);
  const stepIndex = stepOrder.indexOf(stepId);

  if (currentStep === "error") return stepIndex <= currentIndex ? "error" : "pending";
  if (currentStep === "done") return "done";
  if (stepIndex < currentIndex) return "done";
  if (stepIndex === currentIndex) return "active";
  return "pending";
};

export default function ProcessingSteps({ currentStep, chunkCount, error }: ProcessingStepsProps) {
  return (
    <div className="w-full space-y-3 animate-fade-in">
      <p className="font-display text-sm font-semibold text-text-secondary uppercase tracking-widest mb-4">
        Processing
      </p>

      {STEPS.map((step, index) => {
        const status = getStepStatus(step.id, currentStep);

        return (
          <div
            key={step.id}
            className={`
              flex items-center gap-4 p-4 rounded-xl border transition-all duration-500
              ${status === "active"
                ? "border-brand-400/40 bg-brand-400/8"
                : status === "done"
                  ? "border-emerald-500/20 bg-emerald-500/5"
                  : status === "error"
                    ? "border-red-500/20 bg-red-500/5"
                    : "border-[rgba(56,189,248,0.06)] bg-dark-700/40"
              }
            `}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {/* Status icon */}
            <div className={`
              flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
              transition-all duration-500
              ${status === "active" ? "bg-brand-400/20" : ""}
              ${status === "done" ? "bg-emerald-500/20" : ""}
              ${status === "error" ? "bg-red-500/20" : ""}
              ${status === "pending" ? "bg-dark-600" : ""}
            `}>
              {status === "done" && (
                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
              {status === "active" && (
                <div className="w-3 h-3 rounded-full bg-brand-400 animate-pulse" />
              )}
              {status === "error" && (
                <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              {status === "pending" && (
                <div className="w-2 h-2 rounded-full bg-dark-500" />
              )}
            </div>

            {/* Step info */}
            <div className="flex-1">
              <p className={`text-sm font-medium transition-colors duration-300 ${
                status === "done" ? "text-emerald-400" :
                status === "active" ? "text-brand-400" :
                status === "error" ? "text-red-400" :
                "text-text-muted"
              }`}>
                {step.label}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                {status === "done" && step.id === "chunking" && chunkCount
                  ? `${chunkCount} chunks created`
                  : step.description}
              </p>
            </div>

            {/* Active shimmer */}
            {status === "active" && (
              <div className="text-xs text-brand-400 font-mono animate-pulse">
                working...
              </div>
            )}
          </div>
        );
      })}

      {/* Error message */}
      {error && (
        <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
          {error}
        </div>
      )}
    </div>
  );
}
