"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ModeContainer } from "./mode-container";
import { useStreaming } from "@/hooks/use-streaming";
import { useWorkflow } from "@/contexts/workflow-context";

export function DirectorMode() {
  const { state, setDirector } = useWorkflow();
  const [manualScript, setManualScript] = useState("");
  const { generate, isLoading, output, error } = useStreaming();

  const scriptToUse = state.scriptData?.fullScript || manualScript;

  const handleGenerate = async () => {
    await generate("director", { script: scriptToUse });
  };

  const handleSave = () => {
    setDirector({
      storyboard: output,
      equipment: [],
      tips: [],
      scenes: [],
    });
  };

  const canGenerate = scriptToUse.trim().length > 0;

  return (
    <ModeContainer
      title="Hướng dẫn Quay"
      description="Storyboard chi tiết với góc quay, ánh sáng, B-roll"
    >
      {!state.scriptData && (
        <Textarea
          label="Nhập kịch bản thủ công"
          placeholder="Dán kịch bản video của bạn vào đây..."
          rows={6}
          value={manualScript}
          onChange={(e) => setManualScript(e.target.value)}
        />
      )}

      {state.scriptData && (
        <Card title="Kịch bản từ bước trước">
          <p className="line-clamp-4 text-sm text-gray-600">
            {state.scriptData.fullScript}
          </p>
        </Card>
      )}

      <Button
        onClick={handleGenerate}
        isLoading={isLoading}
        disabled={!canGenerate}
      >
        Tạo hướng dẫn quay
      </Button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {output && (
        <Card title="Storyboard chi tiết" actions={<CopyButton text={output} />}>
          <pre className="whitespace-pre-wrap text-sm text-gray-700">
            {output}
          </pre>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Button onClick={handleSave} variant="secondary">
              Lưu hướng dẫn
            </Button>
          </div>
        </Card>
      )}
    </ModeContainer>
  );
}
