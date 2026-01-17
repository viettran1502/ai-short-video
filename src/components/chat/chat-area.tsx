"use client";

// ============================================
// UNIFIED CHAT AREA
// Single continuous conversation across all modes
// When switching modes, keeps all messages and context
// Uses unified API format with full context injection
// ============================================

import { useState, useRef, useEffect, useCallback } from "react";
import { useIPProfile } from "@/contexts/ip-profile-context";
import { useWorkflow } from "@/contexts/workflow-context";
import { useResponseParser } from "@/hooks/use-response-parser";
import { useModeSwitch } from "@/hooks/use-mode-switch";
import { AGENTS } from "@/lib/agents/agent-config";
import { ChatMessage } from "./chat-message";
import { QuickReplies } from "./quick-replies";
import { ChatInput } from "./chat-input";
import { cn } from "@/lib/utils";
import type { ModeType, ChatMessage as ChatMessageType } from "@/types";

interface ChatAreaProps {
  activeMode: ModeType;
  onModeChange?: (mode: ModeType) => void;
}

export function ChatArea({ activeMode, onModeChange }: ChatAreaProps) {
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamOutput, setStreamOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { profile } = useIPProfile();
  const {
    state,
    switchMode,
    addMessage,
    updateLastMessage,
    confirmInsight,
    selectIdea,
  } = useWorkflow();
  const { parseResponse, parseUserInput } = useResponseParser();
  const { handleModeSwitch, checkPrerequisites } = useModeSwitch();

  const agent = AGENTS[activeMode];
  const messages = state.messages;
  const hasMessages = messages.length > 0;
  const hasAssistantResponse = messages.some(
    (m) => m.role === "assistant" && m.content && !m.isStreaming
  );

  // Get context-aware quick replies based on workflow state
  const quickReplies = getSmartQuickReplies(activeMode, state, hasAssistantResponse);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamOutput]);

  // Sync mode with workflow context
  useEffect(() => {
    if (state.currentMode !== activeMode) {
      switchMode(activeMode);
    }
  }, [activeMode, state.currentMode, switchMode]);

  // Update assistant message when streaming
  useEffect(() => {
    if (streamOutput) {
      updateLastMessage(streamOutput, isLoading);
    }
  }, [streamOutput, isLoading, updateLastMessage]);

  // Parse completed response to update workflow state
  useEffect(() => {
    if (!isLoading && streamOutput) {
      parseResponse(streamOutput, activeMode);
    }
  }, [isLoading, streamOutput, activeMode, parseResponse]);

  const handleSubmit = useCallback(
    async (input: string) => {
      if (!input.trim() || isLoading) return;

      // Reset state
      setError(null);
      setStreamOutput("");

      // Add user message to unified conversation
      addMessage({
        role: "user",
        content: input,
        mode: activeMode,
      });
      setInputValue("");

      // Add assistant placeholder
      addMessage({
        role: "assistant",
        content: "",
        isStreaming: true,
        mode: activeMode,
      });

      // Auto-detect confirmations and selections from user input
      parseUserInput(input, activeMode);

      // Call unified API with full context
      setIsLoading(true);
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: input,
            ipProfile: profile,
            workflowState: state,
          }),
        });

        if (!response.ok) {
          throw new Error("API request failed");
        }

        // Read streaming response
        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ") && !line.includes("[DONE]")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullContent += data.content;
                  setStreamOutput(fullContent);
                }
                if (data.error) {
                  setError(data.error);
                }
              } catch {
                // Skip malformed JSON
              }
            }
          }
        }
      } catch (err) {
        console.error("Error generating response:", err);
        setError("Đã có lỗi xảy ra. Vui lòng thử lại.");
        updateLastMessage("Đã có lỗi xảy ra. Vui lòng thử lại.", false);
      } finally {
        setIsLoading(false);
      }
    },
    [activeMode, addMessage, isLoading, profile, state, updateLastMessage, parseUserInput]
  );

  const handleQuickReply = useCallback(
    (action: string) => {
      // Map action to message and handle special actions
      const actionMap: Record<string, string | (() => void)> = {
        // Insight actions
        confirm_insight: () => {
          handleSubmit("Đúng rồi, tôi xác nhận insight này");
        },
        correct_customer: () => setInputValue("Chưa đúng, khách hàng tôi là "),
        add_pain_point: () => setInputValue("Bổ sung nỗi đau: "),
        go_to_matrix: () => {
          onModeChange?.("matrix");
          handleSubmit("Tạo 20 ý tưởng tiêu đề video dựa trên insight đã xác nhận");
        },

        // Matrix actions
        select_idea: () => setInputValue("Viết kịch bản cho ý tưởng số "),
        more_traffic: "Tạo thêm 5 ý tưởng nhóm Lưu lượng",
        more_conversion: "Tạo thêm 5 ý tưởng nhóm Chuyển đổi",
        change_style: "Làm lại 20 tiêu đề với style hài hước hơn",

        // Script actions
        edit_hook: "Sửa lại phần Hook cho mạnh hơn",
        make_shorter: "Làm ngắn lại còn 15 giây",
        make_longer: "Kéo dài thành 60 giây",
        go_to_director: () => {
          onModeChange?.("director");
          handleSubmit("Tạo storyboard và hướng dẫn quay chi tiết");
        },
        copy_script: () => {
          const lastAssistant = messages.filter((m) => m.role === "assistant").pop();
          if (lastAssistant?.content) {
            navigator.clipboard.writeText(lastAssistant.content);
          }
        },

        // Director actions
        simplify: "Đơn giản hơn, tôi quay 1 mình không có nhân viên",
        phone_tips: "Hướng dẫn quay bằng điện thoại chi tiết hơn",
        go_to_style: () => {
          onModeChange?.("style");
          handleSubmit("Chuyển đổi kịch bản theo phong cách KOL");
        },

        // Style actions
        another_kol: () => setInputValue("Chuyển sang style của "),
        keep_original: "Giữ nguyên style gốc, chỉ tối ưu lại câu từ",
      };

      const handler = actionMap[action];
      if (typeof handler === "function") {
        handler();
      } else if (typeof handler === "string") {
        handleSubmit(handler);
      }
    },
    [handleSubmit, messages, onModeChange]
  );

  // Get welcome message based on workflow state
  const getWelcomeContent = () => {
    // If insight is confirmed, show summary
    if (state.insightData?.userConfirmed && activeMode === "matrix") {
      return {
        title: "Sẵn sàng tạo Ma trận Ý tưởng",
        subtitle: `Insight đã xác nhận. Tiếp tục tạo 20 ý tưởng tiêu đề video.`,
        showGreeting: false,
      };
    }

    // If idea is selected, show for script
    if (state.matrixData?.selectedIdea && activeMode === "script") {
      return {
        title: "Sẵn sàng viết Kịch bản",
        subtitle: `Ý tưởng đã chọn: #${state.matrixData.selectedIdea} - "${state.matrixData.selectedIdeaTitle}"`,
        showGreeting: false,
      };
    }

    return {
      title: agent.name,
      subtitle: agent.description,
      showGreeting: true,
    };
  };

  const welcomeContent = getWelcomeContent();

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header with agent info and workflow status */}
      <div
        className={cn(
          "border-b px-4 py-3",
          agent.bgColor,
          agent.borderColor
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{agent.avatar}</span>
            <div>
              <h2 className={cn("font-semibold", agent.color)}>{agent.name}</h2>
              <p className="text-xs text-gray-600">{agent.description}</p>
            </div>
          </div>

          {/* Workflow status badges */}
          <div className="flex items-center gap-2">
            {state.insightData?.userConfirmed && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                ✓ Insight
              </span>
            )}
            {state.matrixData?.selectedIdea && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                ✓ Ý tưởng #{state.matrixData.selectedIdea}
              </span>
            )}
            {state.scriptData?.fullScript && (
              <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-medium text-purple-700">
                ✓ Kịch bản
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4">
        {!hasMessages ? (
          // Show welcome screen
          <div className="flex h-full items-center justify-center">
            <div className="max-w-lg">
              <div className="mb-4 text-center">
                <span
                  className={cn(
                    "inline-flex h-20 w-20 items-center justify-center rounded-2xl text-5xl",
                    agent.bgColor
                  )}
                >
                  {agent.avatar}
                </span>
              </div>

              {welcomeContent.showGreeting ? (
                <div
                  className={cn(
                    "rounded-2xl border p-5",
                    agent.bgColor,
                    agent.borderColor
                  )}
                >
                  <div
                    className="text-sm text-gray-700 whitespace-pre-line"
                    dangerouslySetInnerHTML={{
                      __html: agent.greeting
                        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                        .replace(/\n/g, "<br/>"),
                    }}
                  />
                </div>
              ) : (
                <div className="text-center">
                  <h3 className={cn("text-lg font-semibold", agent.color)}>
                    {welcomeContent.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600">
                    {welcomeContent.subtitle}
                  </p>
                </div>
              )}

              <div className="mt-3 text-center">
                <span
                  className={cn(
                    "inline-block rounded-full px-3 py-1 text-xs font-medium",
                    agent.bgColor,
                    agent.color
                  )}
                >
                  {agent.personality}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message, index) => (
              <ChatMessage
                key={`${message.id}-${index}`}
                message={message}
                isStreaming={message.isStreaming && isLoading}
                streamingContent={
                  message.isStreaming && isLoading ? streamOutput : undefined
                }
                agentConfig={message.role === "assistant" ? AGENTS[message.mode || activeMode] : undefined}
                showModeTag={true}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Smart quick replies based on workflow state */}
      {!isLoading && quickReplies.length > 0 && (
        <div className="border-t border-gray-100 bg-white px-4 py-2">
          <QuickReplies
            replies={quickReplies.map((r) => ({
              ...r,
              variant: "primary" as const,
            }))}
            onSelect={handleQuickReply}
          />
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-gray-200 bg-white p-4">
        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
          placeholder={getPlaceholder(activeMode, state)}
          disabled={isLoading}
          isLoading={isLoading}
          mode={activeMode}
        />
      </div>
    </div>
  );
}

// Get smart quick replies based on workflow state
function getSmartQuickReplies(
  mode: ModeType,
  state: import("@/types").UnifiedWorkflowState,
  hasResponse: boolean
) {
  const replies: Array<{ id: string; label: string; action: string }> = [];

  if (!hasResponse) {
    // Default replies for each mode
    switch (mode) {
      case "insight":
        replies.push({ id: "start", label: "Bắt đầu phân tích", action: "start" });
        break;
      case "matrix":
        if (state.insightData?.userConfirmed) {
          replies.push({ id: "generate", label: "Tạo 20 ý tưởng", action: "generate" });
        }
        break;
    }
    return replies;
  }

  // Context-aware replies based on workflow state
  switch (mode) {
    case "insight":
      if (!state.insightData?.userConfirmed) {
        replies.push(
          { id: "confirm", label: "✅ Đúng rồi, lên ý tưởng đi", action: "confirm_insight" },
          { id: "correct", label: "Chưa đúng, để tôi sửa", action: "correct_customer" },
          { id: "add", label: "Bổ sung nỗi đau", action: "add_pain_point" }
        );
      } else {
        replies.push(
          { id: "matrix", label: "→ Tạo 20 ý tưởng tiêu đề", action: "go_to_matrix" }
        );
      }
      break;

    case "matrix":
      replies.push(
        { id: "select", label: "Viết kịch bản số...", action: "select_idea" },
        { id: "traffic", label: "+ Thêm ý tưởng Lưu lượng", action: "more_traffic" },
        { id: "convert", label: "+ Thêm ý tưởng Chuyển đổi", action: "more_conversion" }
      );
      break;

    case "script":
      replies.push(
        { id: "hook", label: "Sửa lại Hook", action: "edit_hook" },
        { id: "shorter", label: "Ngắn hơn (15s)", action: "make_shorter" },
        { id: "longer", label: "Dài hơn (60s)", action: "make_longer" },
        { id: "director", label: "→ Tạo hướng dẫn quay", action: "go_to_director" },
        { id: "copy", label: "📋 Copy", action: "copy_script" }
      );
      break;

    case "director":
      replies.push(
        { id: "simple", label: "Đơn giản hơn", action: "simplify" },
        { id: "phone", label: "Tips quay điện thoại", action: "phone_tips" },
        { id: "style", label: "→ Chuyển style KOL", action: "go_to_style" }
      );
      break;

    case "style":
      replies.push(
        { id: "another", label: "Thử KOL khác", action: "another_kol" },
        { id: "keep", label: "Giữ nguyên gốc", action: "keep_original" }
      );
      break;
  }

  return replies;
}

// Get placeholder based on mode and state
function getPlaceholder(mode: ModeType, state: import("@/types").UnifiedWorkflowState): string {
  switch (mode) {
    case "insight":
      if (state.insightData?.userConfirmed) {
        return "Bạn có muốn điều chỉnh gì thêm không?";
      }
      return "Nhập sản phẩm/dịch vụ và đối tượng khách hàng...";

    case "matrix":
      if (!state.insightData?.userConfirmed) {
        return "Cần xác nhận Insight trước. Quay lại tab Insight?";
      }
      if (state.matrixData?.selectedIdea) {
        return "Chọn ý tưởng khác hoặc yêu cầu thêm...";
      }
      return "Nhập 'số X' để chọn ý tưởng viết kịch bản...";

    case "script":
      if (!state.matrixData?.selectedIdea) {
        return "Cần chọn ý tưởng từ Matrix trước";
      }
      return "Yêu cầu chỉnh sửa kịch bản...";

    case "director":
      return "Yêu cầu chi tiết hướng dẫn quay...";

    case "style":
      return "Nhập tên KOL/Creator muốn bắt chước style...";

    default:
      return "Nhập tin nhắn...";
  }
}
