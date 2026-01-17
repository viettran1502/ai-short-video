"use client";

// Agents sidebar - left navigation for AI MENTOR modes
// Shows 5 modes with progress indicators + IP Profile form

import { cn } from "@/lib/utils";
import { AGENTS } from "@/lib/agents/agent-config";
import { IPProfileForm } from "@/components/profile/ip-profile-form";
import { useWorkflow } from "@/contexts/workflow-context";
import type { ModeType } from "@/types";

interface AgentsSidebarProps {
  activeMode: ModeType;
  onModeChange: (mode: ModeType) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const MODE_LIST: ModeType[] = ["insight", "matrix", "script", "director", "style"];

// Mode config with display info
const MODES = {
  insight: { id: "insight", name: "Phân tích IP", icon: "🔍", color: "blue" },
  matrix: { id: "matrix", name: "Ma trận Ý tưởng", icon: "💡", color: "yellow" },
  script: { id: "script", name: "Viết Kịch bản", icon: "📝", color: "green" },
  director: { id: "director", name: "Đạo diễn", icon: "🎬", color: "purple" },
  style: { id: "style", name: "Phong cách", icon: "✨", color: "pink" },
} as const;

export function AgentsSidebar({
  activeMode,
  onModeChange,
  collapsed = false,
  onToggleCollapse,
}: AgentsSidebarProps) {
  const { state } = useWorkflow();
  const currentAgent = AGENTS[activeMode];

  // Calculate progress status for each mode
  const getModeStatus = (modeId: ModeType): "completed" | "in_progress" | "not_started" => {
    switch (modeId) {
      case "insight":
        if (state.insightData?.userConfirmed) return "completed";
        if (state.insightData) return "in_progress";
        return "not_started";
      case "matrix":
        if (state.matrixData?.selectedIdea) return "completed";
        if (state.matrixData) return "in_progress";
        return "not_started";
      case "script":
        if (state.scriptData?.fullScript) return "completed";
        if (state.scriptData) return "in_progress";
        return "not_started";
      case "director":
        if (state.directorData?.storyboard) return "completed";
        if (state.directorData) return "in_progress";
        return "not_started";
      case "style":
        if (state.styleData?.styledScript) return "completed";
        if (state.styleData) return "in_progress";
        return "not_started";
      default:
        return "not_started";
    }
  };

  // Get status icon
  const getStatusIcon = (status: "completed" | "in_progress" | "not_started") => {
    switch (status) {
      case "completed":
        return "✅";
      case "in_progress":
        return "🔄";
      default:
        return "⭕";
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Logo/Brand */}
      <div className="border-b border-gray-100 p-4">
        <div className="flex items-center gap-2">
          {collapsed ? (
            <span className="text-2xl">🎯</span>
          ) : (
            <>
              <span className="text-2xl">🎯</span>
              <div>
                <h1 className="font-bold text-gray-900">AI MENTOR</h1>
                <p className="text-xs text-gray-500">Content OS</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Collapse toggle button */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className="mx-2 mt-2 flex items-center justify-center rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title={collapsed ? "Mở rộng" : "Thu gọn"}
        >
          {collapsed ? "→" : "←"}
        </button>
      )}

      {/* Mode list - Top section */}
      <div className="p-2">
        {!collapsed && (
          <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Chọn Mode
          </p>
        )}
        <nav>
          <ul className="space-y-1">
            {MODE_LIST.map((modeId) => {
              const agent = AGENTS[modeId];
              const mode = MODES[modeId];
              const isActive = activeMode === modeId;
              const status = getModeStatus(modeId);
              return (
                <li key={modeId}>
                  <button
                    onClick={() => onModeChange(modeId)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200",
                      isActive
                        ? `${agent.bgColor} ${agent.color} shadow-sm ring-1 ${agent.borderColor}`
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                    title={collapsed ? agent.name : undefined}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg text-xl",
                        isActive ? "bg-white/80" : "bg-gray-100"
                      )}
                    >
                      {mode.icon}
                    </span>
                    {!collapsed && (
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{mode.name}</span>
                          <span className="text-xs">{getStatusIcon(status)}</span>
                        </div>
                        <div
                          className={cn(
                            "truncate text-[11px]",
                            isActive ? "opacity-80" : "text-gray-500"
                          )}
                        >
                          {agent.personality}
                        </div>
                      </div>
                    )}
                    {!collapsed && isActive && (
                      <span className={cn("text-lg", agent.color)}>●</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* IP Profile Form - Middle section (always visible, can edit) */}
      <div className="flex-1 overflow-y-auto">
        <IPProfileForm collapsed={collapsed} />
      </div>

      {/* Workflow progress indicator */}
      {!collapsed && (
        <div className="border-t border-gray-100 p-3">
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-600 mb-2">Tiến độ Workflow</p>
            <div className="flex items-center justify-between">
              {MODE_LIST.map((modeId, index) => {
                const mode = MODES[modeId];
                const isActive = activeMode === modeId;
                const status = getModeStatus(modeId);
                return (
                  <div key={modeId} className="flex items-center">
                    <button
                      onClick={() => onModeChange(modeId)}
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full text-sm transition-all",
                        isActive
                          ? "ring-2 ring-blue-500 ring-offset-1"
                          : "",
                        status === "completed"
                          ? "bg-green-100 text-green-600"
                          : status === "in_progress"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-gray-200 text-gray-400 hover:bg-gray-300"
                      )}
                      title={`${mode.name}: ${status === "completed" ? "Hoàn thành" : status === "in_progress" ? "Đang làm" : "Chưa bắt đầu"}`}
                    >
                      {status === "completed" ? "✓" : mode.icon}
                    </button>
                    {index < MODE_LIST.length - 1 && (
                      <div
                        className={cn(
                          "mx-1 h-0.5 w-3",
                          status === "completed" ? "bg-green-300" : "bg-gray-200"
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Current mode info */}
      {!collapsed && (
        <div className={cn("border-t p-3", currentAgent.bgColor, currentAgent.borderColor)}>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{MODES[activeMode].icon}</span>
            <div>
              <p className={cn("text-sm font-medium", currentAgent.color)}>
                {MODES[activeMode].name}
              </p>
              <p className="text-[11px] text-gray-600">{currentAgent.title}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
