"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ModeContainer } from "./mode-container";
import { useStreaming } from "@/hooks/use-streaming";
import { useWorkflow } from "@/contexts/workflow-context";

interface MatrixModeProps {
  onComplete?: () => void;
}

export function MatrixMode({ onComplete }: MatrixModeProps) {
  const { state, setMatrix } = useWorkflow();
  const [manualInsight, setManualInsight] = useState("");
  const [selectedTitles, setSelectedTitles] = useState<string[]>([]);
  const { generate, isLoading, output, error } = useStreaming();

  const insightContext = state.insightData?.summary || manualInsight;

  const handleGenerate = async () => {
    await generate("matrix", { insight: insightContext });
  };

  const handlePassToScript = () => {
    setMatrix({
      trafficIdeas: [],
      conversionIdeas: [],
      brandingIdeas: [],
      selectedIdea: selectedTitles.length > 0 ? 1 : null,
      selectedIdeaTitle: selectedTitles.length > 0 ? selectedTitles[0] : null,
      selectedIdeaCategory: selectedTitles.length > 0 ? "traffic" : null,
    });
    onComplete?.();
  };

  // Extract titles from output for selection
  const extractedTitles = output
    .split("\n")
    .filter((line) => /^\d+\./.test(line.trim()) || line.trim().startsWith("-"))
    .map((line) => line.replace(/^[\d]+\.\s*/, "").replace(/^-\s*/, "").trim())
    .filter((t) => t.length > 0);

  const toggleTitle = (title: string) => {
    setSelectedTitles((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title]
    );
  };

  return (
    <ModeContainer
      title="Ma trận 20 Tiêu đề"
      description="Tạo 20 tiêu đề viral theo 4 nhóm tâm lý"
    >
      {!state.insightData && (
        <Textarea
          label="Nhập insight thủ công (hoặc quay lại bước Insight)"
          placeholder="Mô tả insight khách hàng của bạn..."
          rows={4}
          value={manualInsight}
          onChange={(e) => setManualInsight(e.target.value)}
        />
      )}

      {state.insightData && (
        <Card title="Insight từ bước trước">
          <p className="text-sm text-gray-600">{state.insightData.summary}</p>
        </Card>
      )}

      <Button
        onClick={handleGenerate}
        isLoading={isLoading}
        disabled={!insightContext}
      >
        Tạo 20 tiêu đề
      </Button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {output && (
        <Card title="Ma trận 20 tiêu đề" actions={<CopyButton text={output} />}>
          <pre className="mb-4 whitespace-pre-wrap text-sm text-gray-700">
            {output}
          </pre>

          {extractedTitles.length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <p className="mb-2 text-sm font-medium text-gray-700">
                Chọn tiêu đề để viết kịch bản:
              </p>
              <div className="flex flex-wrap gap-2">
                {extractedTitles.slice(0, 20).map((title, idx) => (
                  <button
                    key={idx}
                    onClick={() => toggleTitle(title)}
                    className={`rounded-full px-3 py-1 text-sm transition-colors ${
                      selectedTitles.includes(title)
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {title.length > 30 ? title.slice(0, 30) + "..." : title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedTitles.length > 0 && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <p className="mb-2 text-sm text-gray-600">
                Đã chọn: {selectedTitles.length} tiêu đề
              </p>
              <Button onClick={handlePassToScript} variant="secondary">
                Viết kịch bản từ tiêu đề →
              </Button>
            </div>
          )}
        </Card>
      )}
    </ModeContainer>
  );
}
