"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ModeContainer } from "./mode-container";
import { useStreaming } from "@/hooks/use-streaming";
import { useWorkflow } from "@/contexts/workflow-context";
import { STORYTELLING_FORMULAS, type FormulaType } from "@/lib/prompts";

type ConversationStep = "ask_formula" | "ask_duration" | "generating" | "complete";

interface ScriptModeProps {
  onComplete?: () => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90];

// Mô tả ngắn cho mỗi công thức
const FORMULA_DESCRIPTIONS: Record<FormulaType, { icon: string; short: string }> = {
  PSR: { icon: "🎯", short: "Vấn đề → Giải pháp → Kết quả" },
  BBA: { icon: "🔄", short: "Trước → Cầu nối → Sau" },
  MTP: { icon: "💡", short: "Sai lầm → Sự thật → Bằng chứng" },
  MCD: { icon: "📖", short: "Mở đầu → Câu chuyện → Đề nghị" },
  LISTICLE: { icon: "📝", short: "Liệt kê 3 điểm/bước/bí quyết" },
};

export function ScriptMode({ onComplete }: ScriptModeProps) {
  const { state, setScript } = useWorkflow();
  const [manualTitle, setManualTitle] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [customDuration, setCustomDuration] = useState("");
  const [formula, setFormula] = useState<FormulaType>("PSR");
  const [conversationStep, setConversationStep] =
    useState<ConversationStep>("ask_formula");
  const { generate, isLoading, output, error } = useStreaming();

  const titleToUse = state.matrixData?.selectedIdeaTitle || manualTitle;
  const insightContext = state.insightData?.summary || "";

  const handleFormulaSelect = (selectedFormula: FormulaType) => {
    setFormula(selectedFormula);
    setConversationStep("ask_duration");
  };

  const handleDurationSelect = async (seconds: number) => {
    setDuration(seconds);
    setConversationStep("generating");
    await generate("script", {
      title: titleToUse,
      insight: insightContext,
      duration: seconds,
      formula: formula,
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
      formula: formula,
      category: "traffic",
      scenes: [],
      fullScript: output,
      analysis: "",
    });
    onComplete?.();
  };

  const canStart = titleToUse.trim().length > 0;

  return (
    <ModeContainer
      title="Viết Kịch bản"
      description="Kịch bản video ngắn với bảng 3 cột + phân tích hiệu quả"
    >
      {/* Input section */}
      {!state.matrixData?.selectedIdea && (
        <Textarea
          label="Nhập tiêu đề thủ công"
          placeholder="Tiêu đề video của bạn..."
          rows={2}
          value={manualTitle}
          onChange={(e) => setManualTitle(e.target.value)}
        />
      )}

      {state.matrixData?.selectedIdea && (
        <Card title="Tiêu đề đã chọn">
          <p className="text-sm text-gray-700">
            #{state.matrixData.selectedIdea}: {state.matrixData.selectedIdeaTitle}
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

      {!canStart && (conversationStep === "ask_formula" || conversationStep === "ask_duration") && (
        <p className="text-sm text-gray-500">
          Nhập tiêu đề hoặc quay lại bước Ma trận để chọn tiêu đề.
        </p>
      )}

      {/* Bước 1: Chọn công thức storytelling */}
      {conversationStep === "ask_formula" && canStart && (
        <Card title="Chọn công thức storytelling">
          <p className="mb-4 text-sm text-gray-600">
            Mỗi công thức phù hợp với loại nội dung khác nhau
          </p>
          <div className="grid gap-2">
            {(Object.keys(STORYTELLING_FORMULAS) as FormulaType[]).map((key) => (
              <button
                key={key}
                onClick={() => handleFormulaSelect(key)}
                className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-blue-500 hover:bg-blue-50 ${
                  formula === key ? "border-blue-500 bg-blue-50" : "border-gray-200"
                }`}
              >
                <span className="text-2xl">{FORMULA_DESCRIPTIONS[key].icon}</span>
                <div>
                  <div className="font-medium text-gray-900">{key}</div>
                  <div className="text-sm text-gray-500">
                    {FORMULA_DESCRIPTIONS[key].short}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Loading state */}
      {isLoading && (
        <Card title="🧠 ĐANG XỬ LÝ...">
          <div className="space-y-2 font-mono text-sm text-gray-600">
            <div>├── Công thức: {formula}</div>
            <div>├── Thời lượng: {duration}s</div>
            <div>└── Đang tạo bảng kịch bản...</div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
            <span className="text-sm text-gray-500">Xin chờ...</span>
          </div>
        </Card>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Output */}
      {output && !isLoading && (
        <Card
          title={`Kịch bản ${duration}s | ${formula}`}
          actions={<CopyButton text={output} />}
        >
          <div className="mb-3 flex gap-2">
            <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
              {FORMULA_DESCRIPTIONS[formula].icon} {formula}
            </span>
            <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
              {duration}s
            </span>
          </div>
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
