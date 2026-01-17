"use client";

// Chat input component with quick input form
// Supports Enter to send, Shift+Enter for new line

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  showQuickForm?: boolean;
  mode?: "insight" | "matrix" | "script" | "director" | "style";
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Nhập tin nhắn...",
  disabled,
  isLoading,
  showQuickForm = true,
  mode = "insight",
}: ChatInputProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) {
        onSubmit(value);
      }
    }
  };

  const handleSubmit = () => {
    if (value.trim() && !disabled) {
      onSubmit(value);
    }
  };

  return (
    <div className="space-y-3">
      {/* Quick input form - collapsible */}
      {showQuickForm && mode === "insight" && (
        <div
          className={cn(
            "overflow-hidden transition-all duration-200",
            isExpanded ? "max-h-[200px] opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <QuickInputForm
            onSubmit={(product, audience) => {
              onSubmit(`Sản phẩm: ${product}\nĐối tượng: ${audience}`);
              setIsExpanded(false);
            }}
          />
        </div>
      )}

      {/* Toggle quick form button */}
      {showQuickForm && mode === "insight" && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          {isExpanded ? "▲ Ẩn form nhanh" : "▼ Dùng form nhập nhanh"}
        </button>
      )}

      {/* Main input area */}
      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={cn(
              "w-full resize-none rounded-xl border border-gray-300 px-4 py-3 pr-12",
              "text-sm placeholder:text-gray-400",
              "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20",
              "disabled:bg-gray-50 disabled:cursor-not-allowed",
              "transition-all duration-200"
            )}
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          className={cn(
            "h-[46px] w-[46px] rounded-xl p-0 flex-shrink-0",
            "bg-blue-500 hover:bg-blue-600 text-white",
            "disabled:bg-gray-200 disabled:text-gray-400"
          )}
        >
          {isLoading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <span className="text-lg">↑</span>
          )}
        </Button>
      </div>

      {/* Helper text */}
      <p className="text-xs text-gray-400 text-center">
        Enter để gửi • Shift+Enter để xuống dòng
      </p>
    </div>
  );
}

// Quick input form for Insight mode
function QuickInputForm({
  onSubmit,
}: {
  onSubmit: (product: string, audience: string) => void;
}) {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (product.trim() && audience.trim()) {
      onSubmit(product.trim(), audience.trim());
      setProduct("");
      setAudience("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-lg bg-gray-50 p-3 space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Sản phẩm/Dịch vụ
        </label>
        <input
          type="text"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="VD: Khóa học tiếng Anh online"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Đối tượng khách hàng
        </label>
        <input
          type="text"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          placeholder="VD: Nhân viên văn phòng 25-35 tuổi"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>
      <Button
        type="submit"
        disabled={!product.trim() || !audience.trim()}
        className="w-full"
        size="sm"
      >
        Phân tích Insight
      </Button>
    </form>
  );
}
