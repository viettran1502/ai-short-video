"use client";

import { useHistory } from "@/hooks/use-history";
import { Button } from "@/components/ui/button";

interface SidebarHistoryProps {
  mode: string;
  onSelect: (item: { input: Record<string, string>; output: string }) => void;
}

const MODE_LABELS: Record<string, string> = {
  insight: "Insight",
  matrix: "Tiêu đề",
  script: "Kịch bản",
  director: "Hướng dẫn",
  style: "Phong cách",
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SidebarHistory({ mode, onSelect }: SidebarHistoryProps) {
  const { items, clear, isHydrated } = useHistory(mode);

  const modeLabel = MODE_LABELS[mode] || mode;

  if (!isHydrated) {
    return (
      <div className="p-4 text-sm text-gray-400">Đang tải lịch sử...</div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-4 text-sm text-gray-500">
        Chưa có lịch sử {modeLabel}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-100 p-3">
        <h3 className="text-sm font-medium text-gray-700">
          Lịch sử {modeLabel}
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect({ input: item.input, output: item.output })}
            className="w-full border-b border-gray-50 p-3 text-left transition-colors hover:bg-gray-50"
          >
            <p className="line-clamp-2 text-sm text-gray-900">
              {item.output.slice(0, 60)}...
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {formatDate(item.createdAt)}
            </p>
          </button>
        ))}
      </div>

      <div className="border-t border-gray-100 p-3">
        <Button variant="ghost" onClick={clear} size="sm" className="w-full">
          Xóa lịch sử
        </Button>
      </div>
    </div>
  );
}
