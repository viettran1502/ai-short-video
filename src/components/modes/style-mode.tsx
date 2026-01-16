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

export function StyleMode() {
  const { state, setStyle } = useWorkflow();
  const [kolReference, setKolReference] = useState("");
  const [manualScript, setManualScript] = useState("");
  const { generate, isLoading, output, error } = useStreaming();

  const scriptToStyle = state.script?.fullScript || manualScript;

  const handleGenerate = async () => {
    await generate("style", { kolReference, script: scriptToStyle });
  };

  const handleSave = () => {
    setStyle({
      kolReference,
      originalScript: scriptToStyle,
      styledScript: output,
      styleNotes: {
        toneOfVoice: "",
        pacing: "",
        visualStyle: "",
        catchphrases: [],
      },
    });
  };

  const canGenerate = kolReference.trim() && scriptToStyle.trim();

  return (
    <ModeContainer
      title="Phong cách KOL"
      description="Viết lại kịch bản theo phong cách của KOL/Creator yêu thích"
    >
      <Input
        label="Phong cách KOL/Creator"
        placeholder="VD: Phong cách của Thầy Giáo Ba - hài hước, gần gũi, hay dùng từ lóng..."
        value={kolReference}
        onChange={(e) => setKolReference(e.target.value)}
      />

      {!state.script && (
        <Textarea
          label="Nhập kịch bản cần chuyển đổi"
          placeholder="Dán kịch bản gốc vào đây..."
          rows={6}
          value={manualScript}
          onChange={(e) => setManualScript(e.target.value)}
        />
      )}

      {state.script && (
        <Card title="Kịch bản từ bước trước">
          <p className="line-clamp-4 text-sm text-gray-600">
            {state.script.fullScript}
          </p>
        </Card>
      )}

      <Button
        onClick={handleGenerate}
        isLoading={isLoading}
        disabled={!canGenerate}
      >
        Chuyển đổi phong cách
      </Button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {output && (
        <Card
          title="Kịch bản theo phong cách KOL"
          actions={<CopyButton text={output} />}
        >
          <pre className="whitespace-pre-wrap text-sm text-gray-700">
            {output}
          </pre>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Button onClick={handleSave} variant="secondary">
              Lưu kịch bản
            </Button>
          </div>
        </Card>
      )}
    </ModeContainer>
  );
}
