"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ModeContainer } from "./mode-container";
import { useStreaming } from "@/hooks/use-streaming";
import { useWorkflow } from "@/contexts/workflow-context";

type ConversationStep = "ask_duration" | "generating" | "complete";

interface ScriptModeProps {
  onComplete?: () => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90];

export function ScriptMode({ onComplete }: ScriptModeProps) {
  const { state, setScript } = useWorkflow();
  const [manualTitle, setManualTitle] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [customDuration, setCustomDuration] = useState("");
  const [conversationStep, setConversationStep] =
    useState<ConversationStep>("ask_duration");
  const { generate, isLoading, output, error } = useStreaming();

  const titleToUse = state.matrix?.selectedTitles[0] || manualTitle;
  const insightContext = state.insight?.summary || "";

  const handleDurationSelect = async (seconds: number) => {
    setDuration(seconds);
    setConversationStep("generating");
    await generate("script", {
      title: titleToUse,
      insight: insightContext,
      duration: seconds,
    });
    setConversationStep("complete");
  };

  const handleCustomDuration = () => {
    const val = parseInt(customDuration);
    if (val >= 10 && val <= 180) {
      handleDurationSelect(val);
    }
  };

  const handlePassToDirector = () => {
    setScript({
      title: titleToUse,
      duration: duration || 30,
      hook: "",
      problem: "",
      solution: "",
      proof: "",
      cta: "",
      fullScript: output,
    });
    onComplete?.();
  };

  const canStart = titleToUse.trim().length > 0;

  return (
    <ModeContainer
      title="Viết Kịch bản"
      description="Kịch bản theo cấu trúc HOOK → PROBLEM → SOLUTION → PROOF → CTA"
    >
      {/* Input section */}
      {!state.matrix && (
        <Textarea
          label="Nhập tiêu đề thủ công"
          placeholder="Tiêu đề video của bạn..."
          rows={2}
          value={manualTitle}
          onChange={(e) => setManualTitle(e.target.value)}
        />
      )}

      {state.matrix && state.matrix.selectedTitles.length > 0 && (
        <Card title="Tiêu đề đã chọn">
          <p className="text-sm text-gray-700">
            {state.matrix.selectedTitles.join(", ")}
          </p>
        </Card>
      )}

      {/* AI hỏi duration - conversational style */}
      {conversationStep === "ask_duration" && canStart && (
        <Card title="Bạn muốn video dài bao nhiêu giây?">
          <p className="mb-4 text-sm text-gray-600">
            Chọn thời lượng phù hợp với nền tảng của bạn
          </p>
          <div className="flex flex-wrap gap-2">
            {DURATION_OPTIONS.map((sec) => (
              <Button
                key={sec}
                variant="secondary"
                onClick={() => handleDurationSelect(sec)}
                disabled={isLoading}
              >
                {sec}s
              </Button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="number"
              placeholder="Khác (10-180)..."
              className="w-32 rounded-lg border border-gray-300 px-3 py-2 text-sm"
              min={10}
              max={180}
              value={customDuration}
              onChange={(e) => setCustomDuration(e.target.value)}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCustomDuration}
              disabled={
                isLoading ||
                !customDuration ||
                parseInt(customDuration) < 10 ||
                parseInt(customDuration) > 180
              }
            >
              Dùng
            </Button>
          </div>
        </Card>
      )}

      {!canStart && conversationStep === "ask_duration" && (
        <p className="text-sm text-gray-500">
          Nhập tiêu đề hoặc quay lại bước Ma trận để chọn tiêu đề.
        </p>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          Đang viết kịch bản {duration}s...
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Output */}
      {output && !isLoading && (
        <Card
          title={`Kịch bản ${duration}s`}
          actions={<CopyButton text={output} />}
        >
          <pre className="whitespace-pre-wrap text-sm text-gray-700">
            {output}
          </pre>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Button onClick={handlePassToDirector} variant="secondary">
              Tạo hướng dẫn quay →
            </Button>
          </div>
        </Card>
      )}
    </ModeContainer>
  );
}
