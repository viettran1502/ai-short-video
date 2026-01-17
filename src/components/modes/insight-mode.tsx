"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ModeContainer } from "./mode-container";
import { useStreaming } from "@/hooks/use-streaming";
import { useWorkflow } from "@/contexts/workflow-context";

interface InsightModeProps {
  onComplete?: () => void;
}

export function InsightMode({ onComplete }: InsightModeProps) {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const { generate, isLoading, output, error } = useStreaming();
  const { setInsight } = useWorkflow();

  const handleGenerate = async () => {
    await generate("insight", { product, audience });
  };

  const handlePassToMatrix = () => {
    // Try to parse JSON from output, fallback to raw summary
    try {
      const parsed = JSON.parse(output);
      setInsight({
        summary: parsed.summary || output,
        positioning: parsed.positioning || product,
        audience: audience,
        painPoints: parsed.painPoints || [],
        desires: parsed.desires || [],
        marketInsights: parsed.marketInsights || [],
        competitorMistakes: parsed.competitorMistakes || [],
        strategy: parsed.strategy || "",
        userConfirmed: false,
      });
    } catch {
      setInsight({
        summary: output,
        positioning: product,
        audience: audience,
        painPoints: [],
        desires: [],
        marketInsights: [],
        competitorMistakes: [],
        strategy: "",
        userConfirmed: false,
      });
    }
    onComplete?.();
  };

  const canGenerate = product.trim() && audience.trim();

  return (
    <ModeContainer
      title="Phân tích Insight"
      description="Phân tích sâu đối tượng khách hàng để tìm insight mạnh mẽ"
    >
      <div className="space-y-4">
        <Input
          label="Tên sản phẩm/dịch vụ"
          placeholder="VD: Khóa học tiếng Anh online cho người đi làm"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
        />
        <Textarea
          label="Mô tả đối tượng khách hàng"
          placeholder="VD: Nhân viên văn phòng 25-35 tuổi, muốn thăng tiến nhưng yếu tiếng Anh..."
          rows={4}
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
        />
        <Button
          onClick={handleGenerate}
          isLoading={isLoading}
          disabled={!canGenerate}
        >
          Phân tích Insight
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {output && (
        <Card title="Kết quả phân tích" actions={<CopyButton text={output} />}>
          <pre className="whitespace-pre-wrap text-sm text-gray-700">
            {output}
          </pre>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Button onClick={handlePassToMatrix} variant="secondary">
              Tạo tiêu đề từ insight này →
            </Button>
          </div>
        </Card>
      )}
    </ModeContainer>
  );
}
