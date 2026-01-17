"use client";

// Chat message component - renders user and assistant messages
// Uses react-markdown for proper markdown rendering
// Shows mode tags, technique badges, and thinking process styling

import { memo, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { cn } from "@/lib/utils";
import type { ChatMessage as ChatMessageType, BaseAgentDisplay, ModeType } from "@/types";

// Mode tag config
const MODE_TAGS: Record<ModeType, { icon: string; label: string; color: string }> = {
  insight: { icon: "🔍", label: "Insight", color: "bg-blue-100 text-blue-700" },
  matrix: { icon: "💡", label: "Ma trận", color: "bg-yellow-100 text-yellow-700" },
  script: { icon: "📝", label: "Kịch bản", color: "bg-green-100 text-green-700" },
  director: { icon: "🎬", label: "Đạo diễn", color: "bg-purple-100 text-purple-700" },
  style: { icon: "✨", label: "Phong cách", color: "bg-pink-100 text-pink-700" },
};

// Technique labels with colors
const TECHNIQUE_COLORS: Record<string, string> = {
  "[LẬT NHẬN THỨC]": "bg-red-100 text-red-700 border-red-200",
  "[TẠO KHAN HIẾM]": "bg-orange-100 text-orange-700 border-orange-200",
  "[GÂY TÒ MÒ]": "bg-purple-100 text-purple-700 border-purple-200",
  "[BẰNG CHỨNG XH]": "bg-blue-100 text-blue-700 border-blue-200",
  "[GỌI TÊN NỖI ĐAU]": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "[HỨA HẸN KẾT QUẢ]": "bg-green-100 text-green-700 border-green-200",
  "[CHỐT CẢM XÚC]": "bg-pink-100 text-pink-700 border-pink-200",
  "[TẠO GẤP GÁP]": "bg-red-100 text-red-600 border-red-200",
  "[CÂU HỎI TU TỪ]": "bg-indigo-100 text-indigo-700 border-indigo-200",
  "[ĐỐI LẬP]": "bg-gray-100 text-gray-700 border-gray-200",
};

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
  streamingContent?: string;
  agentConfig?: BaseAgentDisplay;
  showModeTag?: boolean;
}

export const ChatMessage = memo(function ChatMessage({
  message,
  isStreaming,
  streamingContent,
  agentConfig,
  showModeTag = true,
}: ChatMessageProps) {
  const content = streamingContent || message.content;
  const isUser = message.role === "user";
  const modeTag = message.mode ? MODE_TAGS[message.mode] : null;

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm",
          isUser
            ? "bg-blue-100 text-blue-600"
            : agentConfig
            ? agentConfig.bgColor
            : "bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600"
        )}
      >
        {isUser ? "👤" : agentConfig?.avatar || "🎯"}
      </div>

      {/* Message content */}
      <div className="max-w-[80%]">
        {/* Mode tag */}
        {showModeTag && modeTag && (
          <div className={cn("mb-1", isUser ? "text-right" : "text-left")}>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                modeTag.color
              )}
            >
              <span>{modeTag.icon}</span>
              <span>{modeTag.label}</span>
            </span>
          </div>
        )}

        {/* Message bubble */}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5",
            isUser
              ? "bg-blue-500 text-white"
              : "bg-white border border-gray-200 text-gray-800"
          )}
        >
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="text-sm">
              <MessageContent content={content} isStreaming={isStreaming} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// Render assistant message content with markdown and special formatting
function MessageContent({
  content,
  isStreaming,
}: {
  content: string;
  isStreaming?: boolean;
}) {
  if (!content) {
    return (
      <div className="flex items-center gap-2 text-gray-500">
        <LoadingDots />
        <span>Đang suy nghĩ...</span>
      </div>
    );
  }

  // Check if this is a thinking process section
  const isThinkingProcess = content.includes("THINKING PROCESS") ||
    (content.includes("🤔") && (content.includes("├──") || content.includes("└──")));

  // Pre-process content to add technique badges
  const processedContent = useMemo(() => processContentWithBadges(content), [content]);

  if (isThinkingProcess) {
    return (
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r my-2">
        <MarkdownRenderer content={processedContent} />
        {isStreaming && <LoadingDots />}
      </div>
    );
  }

  return (
    <div className="prose prose-sm max-w-none">
      <MarkdownRenderer content={processedContent} />
      {isStreaming && <LoadingDots />}
    </div>
  );
}

// Markdown renderer with custom components
function MarkdownRenderer({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        h1: ({ children }) => (
          <h1 className="text-xl font-bold mt-4 mb-2 text-gray-900">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-lg font-bold mt-3 mb-2 text-gray-900">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-base font-semibold mt-2 mb-1 text-gray-800">{children}</h3>
        ),
        p: ({ children }) => <p className="mb-2 leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="list-disc ml-4 mb-2 space-y-1">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal ml-4 mb-2 space-y-1">{children}</ol>,
        li: ({ children }) => <li className="mb-1">{children}</li>,
        strong: ({ children }) => <strong className="font-bold text-gray-900">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        code: ({ className, children }) => {
          const isInline = !className;
          return isInline ? (
            <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800">
              {children}
            </code>
          ) : (
            <code className="block bg-gray-100 p-3 rounded text-sm my-2 overflow-x-auto font-mono">
              {children}
            </code>
          );
        },
        pre: ({ children }) => (
          <pre className="bg-gray-100 p-3 rounded my-2 overflow-x-auto">{children}</pre>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-4 rounded-lg border border-gray-200">
            <table className="min-w-full border-collapse">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-gray-50">{children}</thead>,
        tbody: ({ children }) => <tbody className="divide-y divide-gray-200">{children}</tbody>,
        tr: ({ children }) => <tr className="hover:bg-gray-50 transition-colors">{children}</tr>,
        th: ({ children }) => (
          <th className="border-b border-gray-300 px-4 py-2.5 text-left font-semibold text-gray-700 text-sm">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border-b border-gray-200 px-4 py-2.5 align-top text-sm">
            {children}
          </td>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-blue-500 pl-4 my-3 italic text-gray-700 bg-blue-50 py-2 pr-2 rounded-r">
            {children}
          </blockquote>
        ),
        hr: () => <hr className="my-4 border-gray-200" />,
        a: ({ href, children }) => (
          <a href={href} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

// Process content to convert technique labels to HTML badges
function processContentWithBadges(content: string): string {
  let processed = content;

  // Replace technique labels with markdown-compatible styled spans
  Object.entries(TECHNIQUE_COLORS).forEach(([tag, colors]) => {
    const escapedTag = tag.replace(/[[\]]/g, "\\$&");
    const regex = new RegExp(escapedTag, "g");
    const label = tag.slice(1, -1); // Remove brackets
    // Use HTML span that ReactMarkdown will pass through
    processed = processed.replace(
      regex,
      `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colors}">${label}</span>`
    );
  });

  return processed;
}

// Loading dots animation
function LoadingDots() {
  return (
    <span className="inline-flex gap-1 ml-1">
      <span
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
        style={{ animationDelay: "150ms" }}
      />
      <span
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
        style={{ animationDelay: "300ms" }}
      />
    </span>
  );
}
