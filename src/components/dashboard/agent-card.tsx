"use client";

// Agent card component for dashboard grid
// Shows agent info with hover animation and click to navigate

import { memo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { AgentConfig } from "@/lib/agents/agents-config";

interface AgentCardProps {
  agent: AgentConfig;
}

export const AgentCard = memo(function AgentCard({ agent }: AgentCardProps) {
  return (
    <Link href={`/agent/${agent.id}`} className="block group">
      <div
        className={cn(
          "relative p-5 rounded-2xl border-2 transition-all duration-300",
          "bg-white hover:shadow-lg hover:-translate-y-1",
          agent.borderColor,
          "group-hover:border-purple-300"
        )}
      >
        {/* Avatar & Badge */}
        <div className="flex items-start justify-between mb-4">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl text-2xl",
              agent.bgColor
            )}
          >
            {getAgentEmoji(agent.id)}
          </div>

          {/* Popular Badge */}
          {agent.category === "popular" && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-[10px] font-medium rounded-full">
              ⭐ Phổ biến
            </span>
          )}
        </div>

        {/* Agent Info */}
        <h3 className={cn("font-semibold text-gray-900 mb-1", agent.color)}>
          {agent.name}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
          {agent.description}
        </p>

        {/* Quick Actions Preview */}
        <div className="flex flex-wrap gap-1.5">
          {agent.quickReplies.slice(0, 2).map((reply) => (
            <span
              key={reply.id}
              className={cn(
                "px-2 py-1 text-[10px] rounded-full",
                agent.bgColor,
                agent.color
              )}
            >
              {reply.label}
            </span>
          ))}
        </div>

        {/* Hover Arrow */}
        <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-purple-500 text-lg">→</span>
        </div>
      </div>
    </Link>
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
