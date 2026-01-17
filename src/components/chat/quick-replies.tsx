"use client";

// Quick replies component - action buttons after AI response
// Shows contextual suggestions based on current mode

import { cn } from "@/lib/utils";
import type { QuickReply } from "@/types";

interface QuickRepliesProps {
  replies: QuickReply[];
  onSelect: (action: string) => void;
  disabled?: boolean;
}

export function QuickReplies({ replies, onSelect, disabled }: QuickRepliesProps) {
  if (replies.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-xs text-gray-400 mr-1 self-center">Gợi ý:</span>
      {replies.map((reply) => (
        <button
          key={reply.id}
          onClick={() => onSelect(reply.action)}
          disabled={disabled}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200",
            "hover:scale-105 active:scale-95",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
            reply.variant === "primary"
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200"
          )}
        >
          {reply.label}
        </button>
      ))}
    </div>
  );
}

// Predefined quick reply sets for different scenarios
export const QUICK_REPLY_SETS = {
  // After thinking process confirmation
  thinkingConfirm: [
    { id: "confirm", label: "Đúng rồi, tiếp tục đi", action: "confirm", variant: "primary" as const },
    { id: "edit", label: "Chưa đúng, để tôi bổ sung", action: "edit" },
  ],

  // After matrix generation
  matrixSelect: [
    { id: "select", label: "Viết kịch bản số...", action: "prompt_select", variant: "primary" as const },
    { id: "traffic", label: "Làm sâu Lưu lượng", action: "deep_traffic" },
    { id: "convert", label: "Làm sâu Chuyển đổi", action: "deep_convert" },
    { id: "brand", label: "Làm sâu Nhân hiệu", action: "deep_brand" },
  ],

  // After script generation
  scriptActions: [
    { id: "hook", label: "Sửa lại Hook", action: "edit_hook" },
    { id: "body", label: "Sửa phần Body", action: "edit_body" },
    { id: "cta", label: "Sửa CTA", action: "edit_cta" },
    { id: "export", label: "Export PDF", action: "export", variant: "primary" as const },
  ],

  // After director storyboard
  directorActions: [
    { id: "simplify", label: "Đơn giản hơn", action: "simplify" },
    { id: "detail", label: "Chi tiết hơn", action: "more_detail" },
    { id: "tips", label: "Thêm tips quay", action: "more_tips" },
  ],

  // After style conversion
  styleActions: [
    { id: "apply", label: "Áp dụng", action: "apply", variant: "primary" as const },
    { id: "another", label: "Thử style khác", action: "another_style" },
    { id: "mix", label: "Kết hợp styles", action: "mix_styles" },
  ],

  // Generic continue
  continue: [
    { id: "continue", label: "Tiếp tục", action: "continue", variant: "primary" as const },
    { id: "start_over", label: "Làm lại từ đầu", action: "reset" },
  ],
};
