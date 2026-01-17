"use client";

// Thinking process accordion component
// Shows AI's strategic thinking steps with staggered animation

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { ThinkingStep } from "@/types";

interface ThinkingProcessProps {
  steps: ThinkingStep[];
  isExpanded?: boolean;
  onToggle?: () => void;
}

export function ThinkingProcess({
  steps,
  isExpanded = false,
  onToggle,
}: ThinkingProcessProps) {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  const [visibleSteps, setVisibleSteps] = useState<string[]>([]);

  // Staggered animation - show steps one by one
  useEffect(() => {
    const timeout = setTimeout(() => {
      steps.forEach((step, index) => {
        setTimeout(() => {
          setVisibleSteps((prev) => [...prev, step.id]);
        }, index * 300); // 300ms delay between each step
      });
    }, 100);

    return () => clearTimeout(timeout);
  }, [steps]);

  const toggleStep = (stepId: string) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  if (steps.length === 0) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🧠</span>
          <span className="font-medium text-gray-900">Phân tích chiến lược</span>
        </div>
        <span
          className={cn(
            "text-gray-400 transition-transform duration-200",
            isExpanded && "rotate-180"
          )}
        >
          ▼
        </span>
      </button>

      {/* Content */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-4 pb-4 space-y-2">
          {steps.map((step) => {
            const isVisible = visibleSteps.includes(step.id);
            const isStepExpanded = expandedSteps.has(step.id);

            return (
              <div
                key={step.id}
                className={cn(
                  "transition-all duration-300",
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2"
                )}
              >
                <button
                  onClick={() => toggleStep(step.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 transition-colors"
                >
                  {/* Status icon */}
                  <span className="flex-shrink-0">
                    {step.status === "completed" && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">
                        ✓
                      </span>
                    )}
                    {step.status === "in_progress" && (
                      <span className="flex h-5 w-5 items-center justify-center">
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                      </span>
                    )}
                    {step.status === "pending" && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-gray-400 text-xs">
                        ○
                      </span>
                    )}
                  </span>

                  {/* Title */}
                  <span
                    className={cn(
                      "flex-1 text-sm font-medium",
                      step.status === "completed"
                        ? "text-gray-900"
                        : step.status === "in_progress"
                        ? "text-blue-600"
                        : "text-gray-500"
                    )}
                  >
                    {step.title}
                  </span>

                  {/* Expand icon */}
                  {step.content && (
                    <span
                      className={cn(
                        "text-gray-400 transition-transform duration-200 text-xs",
                        isStepExpanded && "rotate-180"
                      )}
                    >
                      ▼
                    </span>
                  )}
                </button>

                {/* Step content */}
                {step.content && (
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-200 ml-8 mr-3",
                      isStepExpanded ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0"
                    )}
                  >
                    <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                      {step.content}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Parse thinking process from AI output
export function parseThinkingSteps(content: string): ThinkingStep[] {
  const steps: ThinkingStep[] = [];

  // Pattern to match thinking sections
  const thinkingMatch = content.match(/🧠\s*\*?\*?PHÂN TÍCH CHIẾN LƯỢC\*?\*?([\s\S]*?)(?=---|\n\n##|\n\n###|$)/i);

  if (!thinkingMatch) return steps;

  const thinkingContent = thinkingMatch[1];

  // Parse each section
  const sections = [
    { pattern: /\*?\*?1\.\s*ĐỊNH VỊ IP[^]*?(?=\*?\*?2\.|$)/i, title: "1. Định vị IP (Personal Brand)" },
    { pattern: /\*?\*?2\.\s*CHÂN DUNG KHÁN GIẢ[^]*?(?=\*?\*?3\.|$)/i, title: "2. Chân dung khán giả" },
    { pattern: /\*?\*?3\.\s*BỐI CẢNH THỊ TRƯỜNG[^]*?(?=\*?\*?4\.|$)/i, title: "3. Bối cảnh thị trường" },
    { pattern: /\*?\*?4\.\s*CHIẾN LƯỢC NỘI DUNG[^]*?(?=---|$)/i, title: "4. Chiến lược nội dung" },
  ];

  sections.forEach((section, index) => {
    const match = thinkingContent.match(section.pattern);
    if (match) {
      steps.push({
        id: `step-${index + 1}`,
        title: section.title,
        content: match[0].trim(),
        status: "completed",
      });
    }
  });

  return steps;
}
