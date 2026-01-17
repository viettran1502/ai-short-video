"use client";

// Workspace header component
// Shows agent info, back button, model selector, and actions

import { memo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { AgentConfig } from "@/lib/agents/agents-config";

// AI model types
export type AIModel = "deepseek" | "gemini";

interface WorkspaceHeaderProps {
  agent: AgentConfig;
  selectedModel: AIModel;
  onModelChange: (model: AIModel) => void;
  onToggleHistory?: () => void;
  onNewChat?: () => void;
}

export const WorkspaceHeader = memo(function WorkspaceHeader({
  agent,
  selectedModel,
  onModelChange,
  onToggleHistory,
  onNewChat,
}: WorkspaceHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between h-14 px-4">
        {/* Left: Back & Agent Info */}
        <div className="flex items-center gap-3">
          {/* Back to Dashboard */}
          <Link
            href="/"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              "text-gray-500 hover:bg-gray-100 transition-colors"
            )}
          >
            ←
          </Link>

          {/* Agent Avatar */}
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg text-lg",
              agent.bgColor
            )}
          >
            {getAgentEmoji(agent.id)}
          </div>

          {/* Agent Name & Description */}
          <div className="hidden sm:block">
            <h1 className={cn("font-semibold text-sm", agent.color)}>
              {agent.name}
            </h1>
            <p className="text-xs text-gray-500 truncate max-w-[200px]">
              {agent.description}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Model Selector */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onModelChange("deepseek")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                selectedModel === "deepseek"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              Deepseek
            </button>
            <button
              onClick={() => onModelChange("gemini")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                selectedModel === "gemini"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              Gemini
            </button>
          </div>

          {/* Toggle History Sidebar */}
          <button
            onClick={onToggleHistory}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg",
              "text-sm text-gray-600 hover:bg-gray-100 transition-colors"
            )}
          >
            <span>📜</span>
            <span className="hidden sm:inline">Lịch sử</span>
          </button>

          {/* New Chat */}
          <button
            onClick={onNewChat}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg",
              "bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors",
              "text-sm font-medium"
            )}
          >
            <span>+</span>
            <span className="hidden sm:inline">Chat mới</span>
          </button>
        </div>
      </div>
    </header>
  );
});

// Map agent ID to emoji
function getAgentEmoji(agentId: string): string {
  const emojiMap: Record<string, string> = {
    "ip-consultant": "🎯",
    "script-writer": "📝",
    "viral-finder": "🔥",
    "hook-optimizer": "🎣",
    "script-rewriter": "🔄",
    "director": "🎬",
    "style-master": "✨",
    "trend-catcher": "📈",
    "customer-finder": "🎯",
    "vlog-food": "🍜",
  };
  return emojiMap[agentId] || "🤖";
}
