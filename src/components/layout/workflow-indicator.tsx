"use client";

const STEPS = [
  { id: "insight", label: "Insight" },
  { id: "matrix", label: "Tiêu đề" },
  { id: "script", label: "Kịch bản" },
  { id: "director", label: "Quay" },
];

interface WorkflowIndicatorProps {
  currentStep: string;
}

export function WorkflowIndicator({ currentStep }: WorkflowIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center gap-1 text-sm">
      {STEPS.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <span
            className={`rounded px-2 py-1 transition-colors ${
              index <= currentIndex
                ? "bg-blue-100 text-blue-700"
                : "text-gray-400"
            }`}
          >
            {step.label}
          </span>
          {index < STEPS.length - 1 && (
            <span className="mx-1 text-gray-300">→</span>
          )}
        </div>
      ))}
    </div>
  );
}
