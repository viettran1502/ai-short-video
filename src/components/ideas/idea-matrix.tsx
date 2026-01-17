"use client";

// Idea matrix component - displays 20 ideas in 3 groups
// Groups: Lưu lượng (7), Chuyển đổi (7), Nhân hiệu (6)

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

interface Idea {
  number: number;
  title: string;
  reason: string;
  insight?: string;
}

interface IdeaGroup {
  name: string;
  icon: string;
  description: string;
  color: string;
  bgColor: string;
  ideas: Idea[];
}

interface IdeaMatrixProps {
  content: string; // Raw AI output containing the matrix
  onSelectIdea?: (ideaNumber: number, title: string) => void;
  className?: string;
}

export function IdeaMatrix({ content, onSelectIdea, className }: IdeaMatrixProps) {
  const [selectedIdea, setSelectedIdea] = useState<number | null>(null);
  const groups = useMemo(() => parseIdeaMatrix(content), [content]);

  if (groups.length === 0 || groups.every((g) => g.ideas.length === 0)) {
    return (
      <div className={cn("text-center py-8 text-gray-500", className)}>
        Chưa có ý tưởng
      </div>
    );
  }

  const handleSelect = (idea: Idea) => {
    setSelectedIdea(idea.number);
    onSelectIdea?.(idea.number, idea.title);
  };

  return (
    <div className={cn("space-y-6", className)}>
      {groups.map((group) => (
        <div key={group.name} className="space-y-3">
          {/* Group header */}
          <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg", group.bgColor)}>
            <span className="text-xl">{group.icon}</span>
            <div>
              <h3 className={cn("font-semibold", group.color)}>{group.name}</h3>
              <p className="text-xs text-gray-500">{group.description}</p>
            </div>
          </div>

          {/* Ideas list */}
          <div className="space-y-2 pl-2">
            {group.ideas.map((idea) => (
              <button
                key={idea.number}
                onClick={() => handleSelect(idea)}
                className={cn(
                  "w-full text-left rounded-lg border p-3 transition-all duration-200",
                  "hover:border-blue-300 hover:bg-blue-50/50",
                  selectedIdea === idea.number
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20"
                    : "border-gray-200 bg-white"
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Number badge */}
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      selectedIdea === idea.number
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-600"
                    )}
                  >
                    {idea.number}
                  </span>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm">
                      {idea.title}
                    </p>
                    {idea.reason && (
                      <p className="mt-1 text-xs text-gray-500">
                        💡 {idea.reason}
                      </p>
                    )}
                    {idea.insight && (
                      <p className="mt-1 text-xs text-gray-400">
                        📍 Insight: {idea.insight}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Selection prompt */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-center">
        <p className="text-sm font-medium text-blue-700">
          👉 Click vào ý tưởng để viết kịch bản
        </p>
        {selectedIdea && (
          <p className="mt-1 text-xs text-blue-600">
            Đã chọn ý tưởng #{selectedIdea}
          </p>
        )}
      </div>
    </div>
  );
}

// Parse AI output to extract idea matrix
function parseIdeaMatrix(content: string): IdeaGroup[] {
  const groups: IdeaGroup[] = [
    {
      name: "NHÓM LƯU LƯỢNG",
      icon: "🚀",
      description: "Thu hút người xem mới",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
      ideas: [],
    },
    {
      name: "NHÓM CHUYỂN ĐỔI",
      icon: "💰",
      description: "Biến người xem thành khách hàng",
      color: "text-green-700",
      bgColor: "bg-green-50",
      ideas: [],
    },
    {
      name: "NHÓM NHÂN HIỆU",
      icon: "🌟",
      description: "Xây dựng thương hiệu cá nhân",
      color: "text-purple-700",
      bgColor: "bg-purple-50",
      ideas: [],
    },
  ];

  // Try to parse table format first
  const tablePattern = /\|\s*(\d+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]*)\s*\|/g;
  let match;

  while ((match = tablePattern.exec(content)) !== null) {
    const number = parseInt(match[1], 10);
    const title = match[2].trim();
    const reason = match[3].trim();
    const insight = match[4]?.trim() || "";

    const idea: Idea = { number, title, reason, insight };

    // Assign to correct group based on number
    if (number >= 1 && number <= 7) {
      groups[0].ideas.push(idea);
    } else if (number >= 8 && number <= 14) {
      groups[1].ideas.push(idea);
    } else if (number >= 15 && number <= 20) {
      groups[2].ideas.push(idea);
    }
  }

  // Fallback: try to parse list format
  if (groups.every((g) => g.ideas.length === 0)) {
    const listPattern = /(\d+)\.\s*(.+?)(?:\s*→\s*(?:Logic|TẠI SAO):\s*(.+?))?(?:\n|$)/gi;

    while ((match = listPattern.exec(content)) !== null) {
      const number = parseInt(match[1], 10);
      const title = match[2].trim();
      const reason = match[3]?.trim() || "";

      const idea: Idea = { number, title, reason };

      if (number >= 1 && number <= 7) {
        groups[0].ideas.push(idea);
      } else if (number >= 8 && number <= 14) {
        groups[1].ideas.push(idea);
      } else if (number >= 15 && number <= 20) {
        groups[2].ideas.push(idea);
      }
    }
  }

  return groups;
}

// Check if content contains idea matrix
export function hasIdeaMatrix(content: string): boolean {
  return /NHÓM LƯU LƯỢNG|NHÓM CHUYỂN ĐỔI|NHÓM NHÂN HIỆU|🚀|💰|🌟/i.test(content);
}
