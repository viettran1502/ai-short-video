"use client";

// Workspace chat component
// Main chat interface for agent conversation

import { memo, useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { ChatMessage } from "@/components/chat/chat-message";
import { useVideoUrlDetector } from "@/hooks/use-video-url-detector";
import type { AgentConfig } from "@/lib/agents/agents-config";
import type { ChatMessage as ChatMessageType } from "@/types";

interface WorkspaceChatProps {
  agent: AgentConfig;
  messages: ChatMessageType[];
  isStreaming: boolean;
  streamingContent: string;
  // displayContent: shown in chat, apiContent: sent to AI (optional)
  onSendMessage: (displayContent: string, apiContent?: string) => void;
}

export const WorkspaceChat = memo(function WorkspaceChat({
  agent,
  messages,
  isStreaming,
  streamingContent,
  onSendMessage,
}: WorkspaceChatProps) {
  const [inputValue, setInputValue] = useState("");
  const [isFetchingTranscript, setIsFetchingTranscript] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Video URL detector hook
  const { isEnabled: isVideoDetectorEnabled, detectUrl, fetchTranscript, formatTranscriptMessage } =
    useVideoUrlDetector(agent.id);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  // Auto-resize textarea
  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputValue(e.target.value);
      // Auto-resize
      e.target.style.height = "auto";
      e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
    },
    []
  );

  // Handle send - detect URL and fetch transcript if needed
  const handleSend = useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming || isFetchingTranscript) return;

    // Check if input contains video URL (only for script-rewriter agent)
    if (isVideoDetectorEnabled) {
      const detected = detectUrl(trimmed);
      if (detected) {
        // Fetch transcript first
        setIsFetchingTranscript(true);
        try {
          const result = await fetchTranscript(detected.url);
          if (result?.success && result.transcript) {
            // Display: only link, API: transcript for AI to process
            const displayMessage = detected.url;
            const apiMessage = formatTranscriptMessage(result);
            setInputValue("");
            if (inputRef.current) inputRef.current.style.height = "auto";
            onSendMessage(displayMessage, apiMessage);
            return;
          }
        } finally {
          setIsFetchingTranscript(false);
        }
      }
    }

    // Normal message send
    onSendMessage(trimmed);
    setInputValue("");

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
  }, [inputValue, isStreaming, isFetchingTranscript, isVideoDetectorEnabled, detectUrl, fetchTranscript, formatTranscriptMessage, onSendMessage]);

  // Handle keyboard
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // Handle quick reply click
  const handleQuickReply = useCallback(
    (message: string) => {
      if (isStreaming) return;
      onSendMessage(message);
    },
    [isStreaming, onSendMessage]
  );

  const showGreeting = messages.length === 0;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Greeting when no messages */}
          {showGreeting && (
            <div className="text-center py-8">
              {/* Agent Avatar */}
              <div
                className={cn(
                  "inline-flex h-16 w-16 items-center justify-center rounded-2xl text-3xl mb-4",
                  agent.bgColor
                )}
              >
                {getAgentEmoji(agent.id)}
              </div>

              {/* Agent Name */}
              <h2 className={cn("text-xl font-bold mb-2", agent.color)}>
                {agent.name}
              </h2>

              {/* Greeting Message */}
              <div className="bg-white rounded-2xl p-4 text-left border border-gray-200 max-w-lg mx-auto">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {agent.greeting}
                </p>
              </div>

              {/* Quick Replies */}
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {agent.quickReplies.map((reply) => (
                  <button
                    key={reply.id}
                    onClick={() => handleQuickReply(reply.message)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm",
                      "border-2 transition-all duration-200",
                      agent.borderColor,
                      agent.bgColor,
                      agent.color,
                      "hover:shadow-md hover:-translate-y-0.5"
                    )}
                  >
                    {reply.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {messages.map((message, index) => (
            <ChatMessage
              key={`${message.id}-${index}`}
              message={message}
              isStreaming={
                isStreaming && index === messages.length - 1 && message.role === "assistant"
              }
              streamingContent={
                isStreaming && index === messages.length - 1 && message.role === "assistant"
                  ? streamingContent
                  : undefined
              }
              agentConfig={message.role === "assistant" ? agent : undefined}
              showModeTag={false}
            />
          ))}

          {/* Streaming placeholder when waiting for response */}
          {isStreaming && messages[messages.length - 1]?.role === "user" && (
            <ChatMessage
              message={{
                id: "streaming",
                role: "assistant",
                content: streamingContent || "",
                timestamp: new Date(),
              }}
              isStreaming={true}
              streamingContent={streamingContent}
              agentConfig={agent}
              showModeTag={false}
            />
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="max-w-3xl mx-auto">
          {/* Quick Replies when chatting */}
          {messages.length > 0 && !isStreaming && (
            <div className="flex flex-wrap gap-2 mb-3">
              {agent.quickReplies.slice(0, 3).map((reply) => (
                <button
                  key={reply.id}
                  onClick={() => handleQuickReply(reply.message)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs",
                    "border transition-colors",
                    "border-gray-200 text-gray-600",
                    "hover:border-purple-300 hover:text-purple-700 hover:bg-purple-50"
                  )}
                >
                  {reply.label}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder={agent.placeholder}
                rows={1}
                disabled={isStreaming || isFetchingTranscript}
                className={cn(
                  "w-full px-4 py-3 rounded-2xl resize-none",
                  "border border-gray-200 bg-gray-50",
                  "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent",
                  "text-sm placeholder:text-gray-400",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              />
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isStreaming || isFetchingTranscript}
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-xl",
                "transition-all duration-200",
                inputValue.trim() && !isStreaming && !isFetchingTranscript
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              )}
            >
              {isStreaming || isFetchingTranscript ? (
                <span className="animate-pulse">...</span>
              ) : (
                <span>↑</span>
              )}
            </button>
          </div>

          {/* Hint */}
          <p className="text-[10px] text-gray-400 text-center mt-2">
            Enter để gửi • Shift+Enter để xuống dòng
          </p>
        </div>
      </div>
    </div>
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
