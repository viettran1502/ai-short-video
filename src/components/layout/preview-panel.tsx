"use client";

// Preview panel - right column showing script output and actions
// Displays generated content with Copy, Export, Edit buttons

import { useState } from "react";
import { useWorkflow } from "@/contexts/workflow-context";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

interface PreviewPanelProps {
  className?: string;
}

export function PreviewPanel({ className }: PreviewPanelProps) {
  const { state } = useWorkflow();
  const [activeTab, setActiveTab] = useState<"script" | "insight" | "matrix">("script");

  // Determine what content is available (using new unified property names)
  const hasScript = !!state.scriptData?.fullScript;
  const hasDirector = !!state.directorData;
  const hasMatrix = !!state.matrixData;
  const hasInsight = !!state.insightData;
  const hasAnyContent = hasScript || hasMatrix || hasInsight;

  const handleExportPDF = () => {
    // TODO: Implement PDF export with jsPDF
    console.log("Export PDF - to be implemented");
    alert("Tính năng export PDF đang được phát triển");
  };

  const handleEdit = () => {
    // TODO: Implement edit mode
    console.log("Edit script - to be implemented");
  };

  const handleRegenerate = () => {
    // TODO: Implement regenerate
    console.log("Regenerate - to be implemented");
  };

  return (
    <div className={cn("flex h-full flex-col bg-gray-50", className)}>
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Preview</h2>
            <p className="text-xs text-gray-500">Kịch bản & Output</p>
          </div>
          {hasAnyContent && (
            <CopyButton
              text={state.scriptData?.fullScript || state.insightData?.summary || ""}
              className="text-xs"
            />
          )}
        </div>
      </div>

      {/* Tabs if multiple content types available */}
      {hasAnyContent && (
        <div className="flex border-b border-gray-200 bg-white">
          {hasScript && (
            <button
              onClick={() => setActiveTab("script")}
              className={cn(
                "flex-1 px-3 py-2 text-xs font-medium transition-colors",
                activeTab === "script"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              📝 Kịch bản
            </button>
          )}
          {hasInsight && (
            <button
              onClick={() => setActiveTab("insight")}
              className={cn(
                "flex-1 px-3 py-2 text-xs font-medium transition-colors",
                activeTab === "insight"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              🔍 Insight
            </button>
          )}
          {hasMatrix && (
            <button
              onClick={() => setActiveTab("matrix")}
              className={cn(
                "flex-1 px-3 py-2 text-xs font-medium transition-colors",
                activeTab === "matrix"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              💡 Tiêu đề
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {!hasAnyContent ? (
          <div className="flex h-full items-center justify-center text-center">
            <div className="max-w-xs">
              <div className="mb-3 text-5xl">📝</div>
              <p className="text-sm font-medium text-gray-700">
                Chưa có nội dung
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Bắt đầu tạo nội dung để xem preview ở đây
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Script preview */}
            {activeTab === "script" && hasScript && (
              <div className="rounded-lg border border-gray-200 bg-white">
                <div className="border-b border-gray-100 px-4 py-2">
                  <h3 className="text-sm font-medium text-gray-900">
                    {state.scriptData?.title || "Kịch bản"}
                  </h3>
                  {state.scriptData?.duration && (
                    <p className="text-xs text-gray-500">
                      {state.scriptData.duration} giây
                    </p>
                  )}
                </div>
                <div className="p-4">
                  <pre className="max-h-[400px] overflow-auto whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                    {state.scriptData?.fullScript}
                  </pre>
                </div>
              </div>
            )}

            {/* Insight preview */}
            {activeTab === "insight" && hasInsight && (
              <div className="space-y-3">
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <h3 className="mb-2 text-sm font-medium text-gray-900">
                    💡 Insight mạnh nhất
                  </h3>
                  <p className="text-sm text-gray-700">{state.insightData?.summary}</p>
                </div>

                {state.insightData?.painPoints && state.insightData.painPoints.length > 0 && (
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-900">
                      🔥 Nỗi đau chính
                    </h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                      {state.insightData.painPoints.map((point, i) => (
                        <li key={i}>• {point}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Show confirmation status */}
                {state.insightData?.userConfirmed && (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                    <p className="text-sm text-green-700">
                      ✅ Insight đã được xác nhận
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Matrix preview */}
            {activeTab === "matrix" && hasMatrix && (
              <div className="space-y-3">
                {state.matrixData?.selectedIdea && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <h3 className="mb-2 text-sm font-medium text-blue-900">
                      ✅ Ý tưởng đã chọn
                    </h3>
                    <p className="text-sm font-medium text-blue-700">
                      #{state.matrixData.selectedIdea}: {state.matrixData.selectedIdeaTitle}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Nhóm: {state.matrixData.selectedIdeaCategory === "traffic" ? "Lưu lượng" :
                        state.matrixData.selectedIdeaCategory === "conversion" ? "Chuyển đổi" : "Nhân hiệu"}
                    </p>
                  </div>
                )}

                {/* Traffic ideas */}
                {state.matrixData?.trafficIdeas && state.matrixData.trafficIdeas.length > 0 && (
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-900">
                      🚀 Lưu lượng ({state.matrixData.trafficIdeas.length})
                    </h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                      {state.matrixData.trafficIdeas.map((idea) => (
                        <li key={idea.number}>
                          <span className="font-medium">{idea.number}.</span> {idea.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Conversion ideas */}
                {state.matrixData?.conversionIdeas && state.matrixData.conversionIdeas.length > 0 && (
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-900">
                      💰 Chuyển đổi ({state.matrixData.conversionIdeas.length})
                    </h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                      {state.matrixData.conversionIdeas.map((idea) => (
                        <li key={idea.number}>
                          <span className="font-medium">{idea.number}.</span> {idea.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Branding ideas */}
                {state.matrixData?.brandingIdeas && state.matrixData.brandingIdeas.length > 0 && (
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-900">
                      🌟 Nhân hiệu ({state.matrixData.brandingIdeas.length})
                    </h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                      {state.matrixData.brandingIdeas.map((idea) => (
                        <li key={idea.number}>
                          <span className="font-medium">{idea.number}.</span> {idea.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      {hasScript && (
        <div className="border-t border-gray-200 bg-white p-3">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleExportPDF}
              variant="secondary"
              size="sm"
              className="text-xs"
            >
              📄 Export PDF
            </Button>
            <Button
              onClick={handleEdit}
              variant="secondary"
              size="sm"
              className="text-xs"
            >
              ✏️ Sửa lại
            </Button>
            <Button
              onClick={handleRegenerate}
              variant="secondary"
              size="sm"
              className="text-xs"
            >
              🔄 Tạo lại
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
