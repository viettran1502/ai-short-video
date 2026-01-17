"use client";

// Agent Workspace Page
// Chat interface for specific agent with history sidebar

import { useState, useCallback, useEffect, use } from "react";
import { notFound } from "next/navigation";
import { WorkspaceHeader, ChatHistorySidebar, WorkspaceChat } from "@/components/workspace";
import type { AIModel } from "@/components/workspace";
import { WorkflowProvider } from "@/contexts/workflow-context";
import { IPProfileProvider, useIPProfile } from "@/contexts/ip-profile-context";
import { getAgentById } from "@/lib/agents/agents-config";
import type { ChatMessage } from "@/types";

// Storage keys
const getStorageKey = (agentId: string) => `ai-mentor-chat-${agentId}`;
const MODEL_STORAGE_KEY = "preferred-ai-model";

interface ChatSession {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
  messageCount: number;
  messages: ChatMessage[];
}

// Main workspace content
function WorkspaceContent({ agentId }: { agentId: string }) {
  const agent = getAgentById(agentId);
  const { profile } = useIPProfile();

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [selectedModel, setSelectedModel] = useState<AIModel>("deepseek");

  // Load preferred model from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(MODEL_STORAGE_KEY);
      if (saved === "deepseek" || saved === "gemini") {
        setSelectedModel(saved);
      }
    } catch (err) {
      console.error("Failed to load preferred model:", err);
    }
  }, []);

  // Handle model change
  const handleModelChange = useCallback((model: AIModel) => {
    setSelectedModel(model);
    try {
      localStorage.setItem(MODEL_STORAGE_KEY, model);
    } catch (err) {
      console.error("Failed to save preferred model:", err);
    }
  }, []);

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(getStorageKey(agentId));
      if (saved) {
        const parsed = JSON.parse(saved);
        // Restore Date objects
        const restoredSessions = parsed.map((s: ChatSession) => ({
          ...s,
          timestamp: new Date(s.timestamp),
          messages: s.messages.map((m: ChatMessage) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          })),
        }));
        setSessions(restoredSessions);
      }
    } catch (err) {
      console.error("Failed to load chat sessions:", err);
    }
  }, [agentId]);

  // Save sessions to localStorage
  useEffect(() => {
    if (sessions.length > 0) {
      try {
        localStorage.setItem(getStorageKey(agentId), JSON.stringify(sessions));
      } catch (err) {
        console.error("Failed to save chat sessions:", err);
      }
    }
  }, [sessions, agentId]);

  // Handle 404 if agent not found
  if (!agent) {
    notFound();
  }

  // Create new chat session
  const handleNewChat = useCallback(() => {
    // Save current session if it has messages
    if (messages.length > 0 && !activeSessionId) {
      const newSession: ChatSession = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        title: messages[0]?.content.slice(0, 50) || "Cuộc hội thoại mới",
        preview: messages[messages.length - 1]?.content.slice(0, 100) || "",
        timestamp: new Date(),
        messageCount: messages.length,
        messages: messages,
      };
      setSessions((prev) => [newSession, ...prev]);
    }

    // Reset current chat
    setMessages([]);
    setActiveSessionId(null);
  }, [messages, activeSessionId]);

  // Select session from history
  const handleSelectSession = useCallback((sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId);
    if (session) {
      setMessages(session.messages);
      setActiveSessionId(sessionId);
    }
  }, [sessions]);

  // Delete session
  const handleDeleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setMessages([]);
      setActiveSessionId(null);
    }
  }, [activeSessionId]);

  // Toggle history sidebar
  const toggleHistory = useCallback(() => {
    setIsHistoryOpen((prev) => !prev);
  }, []);

  // Send message
  // displayContent: shown in chat UI
  // apiContent: sent to AI API (if different from displayContent)
  const handleSendMessage = useCallback(
    async (displayContent: string, apiContent?: string) => {
      // Add user message (show displayContent in UI)
      const userMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        role: "user",
        content: displayContent,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // Start streaming
      setIsStreaming(true);
      setStreamingContent("");

      // Use apiContent if provided, otherwise use displayContent
      const messageForAPI = apiContent || displayContent;

      try {
        // Call API with selected model
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: messageForAPI,
            agentId: agent.id,
            systemPrompt: agent.systemPrompt,
            ipProfile: profile,
            messages: messages.slice(-10), // Last 10 messages for context
            model: selectedModel, // Include selected AI model
          }),
        });

        if (!response.ok) {
          throw new Error("API request failed");
        }

        // Handle SSE streaming
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                if (data === "[DONE]") continue;

                try {
                  const parsed = JSON.parse(data);
                  if (parsed.content) {
                    fullContent += parsed.content;
                    setStreamingContent(fullContent);
                  }
                } catch {
                  // Skip invalid JSON
                }
              }
            }
          }
        }

        // Add assistant message
        const assistantMessage: ChatMessage = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          content: fullContent,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        console.error("Failed to send message:", err);
        // Add error message
        const errorMessage: ChatMessage = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          content: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsStreaming(false);
        setStreamingContent("");
      }
    },
    [agent, profile, messages, selectedModel]
  );

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Header */}
      <WorkspaceHeader
        agent={agent}
        selectedModel={selectedModel}
        onModelChange={handleModelChange}
        onToggleHistory={toggleHistory}
        onNewChat={handleNewChat}
      />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* History Sidebar */}
        <ChatHistorySidebar
          agent={agent}
          sessions={sessions}
          activeSessionId={activeSessionId || undefined}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
          isOpen={isHistoryOpen}
        />

        {/* Chat Area */}
        <div className="flex-1">
          <WorkspaceChat
            agent={agent}
            messages={messages}
            isStreaming={isStreaming}
            streamingContent={streamingContent}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
}

// Page component
export default function AgentWorkspacePage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = use(params);

  return (
    <WorkflowProvider>
      <IPProfileProvider>
        <WorkspaceContent agentId={agentId} />
      </IPProfileProvider>
    </WorkflowProvider>
  );
}
