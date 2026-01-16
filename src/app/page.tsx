"use client";

import { useState, useCallback } from "react";
import { WorkflowIndicator } from "@/components/layout/workflow-indicator";
import { SidebarHistory } from "@/components/layout/sidebar-history";
import { Tabs } from "@/components/ui/tabs";
import { WorkflowProvider } from "@/contexts/workflow-context";
import { InsightMode } from "@/components/modes/insight-mode";
import { MatrixMode } from "@/components/modes/matrix-mode";
import { ScriptMode } from "@/components/modes/script-mode";
import { DirectorMode } from "@/components/modes/director-mode";
import { StyleMode } from "@/components/modes/style-mode";
import type { ModeType } from "@/types";

const TABS = [
  { id: "insight", label: "Insight" },
  { id: "matrix", label: "Tiêu đề" },
  { id: "script", label: "Kịch bản" },
  { id: "director", label: "Quay" },
  { id: "style", label: "Phong cách" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<ModeType>("insight");
  const [showSidebar, setShowSidebar] = useState(false);

  const handleModeComplete = useCallback((nextMode: ModeType) => {
    setActiveTab(nextMode);
  }, []);

  const handleHistorySelect = useCallback(
    (item: { input: Record<string, string>; output: string }) => {
      // Log for now - can be enhanced to restore state
      console.log("Restore from history:", item);
    },
    []
  );

  return (
    <WorkflowProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white px-4 py-3">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">
              Trợ lý Kịch bản Video
            </h1>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="rounded-lg p-2 text-sm text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              {showSidebar ? "Đóng" : "Lịch sử"}
            </button>
          </div>
        </header>

        <div className="mx-auto flex max-w-6xl">
          {/* Sidebar - Desktop always visible, Mobile toggle */}
          <aside
            className={`min-h-[calc(100vh-57px)] w-64 border-r border-gray-200 bg-white ${
              showSidebar ? "block" : "hidden"
            } lg:block`}
          >
            <SidebarHistory mode={activeTab} onSelect={handleHistorySelect} />
          </aside>

          {/* Main content */}
          <main className="flex-1 p-4 lg:p-6">
            {/* Workflow indicator - hide for Style mode */}
            {activeTab !== "style" && (
              <div className="mb-4">
                <WorkflowIndicator currentStep={activeTab} />
              </div>
            )}

            {/* Tabs */}
            <div className="mb-6">
              <Tabs
                tabs={TABS}
                activeTab={activeTab}
                onTabChange={(id) => setActiveTab(id as ModeType)}
              />
            </div>

            {/* Mode content */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 lg:p-6">
              {activeTab === "insight" && (
                <InsightMode onComplete={() => handleModeComplete("matrix")} />
              )}
              {activeTab === "matrix" && (
                <MatrixMode onComplete={() => handleModeComplete("script")} />
              )}
              {activeTab === "script" && (
                <ScriptMode onComplete={() => handleModeComplete("director")} />
              )}
              {activeTab === "director" && <DirectorMode />}
              {activeTab === "style" && <StyleMode />}
            </div>
          </main>
        </div>
      </div>
    </WorkflowProvider>
  );
}
