"use client";

// Chat history sidebar for workspace
// Shows list of previous conversations with this agent

import { memo, useMemo } from "react";
import { cn } from "@/lib/utils";
import type { AgentConfig } from "@/lib/agents/agents-config";

interface ChatSession {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
  messageCount: number;
}

interface ChatHistorySidebarProps {
  agent: AgentConfig;
  sessions: ChatSession[];
  activeSessionId?: string;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  isOpen: boolean;
}

export const ChatHistorySidebar = memo(function ChatHistorySidebar({
  agent,
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  isOpen,
}: ChatHistorySidebarProps) {
  // Group sessions by date
  const groupedSessions = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const groups: { label: string; sessions: ChatSession[] }[] = [
      { label: "Hôm nay", sessions: [] },
      { label: "Hôm qua", sessions: [] },
      { label: "7 ngày trước", sessions: [] },
      { label: "Cũ hơn", sessions: [] },
    ];

    sessions.forEach((session) => {
      const sessionDate = new Date(session.timestamp);
      if (sessionDate.toDateString() === today.toDateString()) {
        groups[0].sessions.push(session);
      } else if (sessionDate.toDateString() === yesterday.toDateString()) {
        groups[1].sessions.push(session);
      } else if (sessionDate >= weekAgo) {
        groups[2].sessions.push(session);
      } else {
        groups[3].sessions.push(session);
      }
    });

    return groups.filter((g) => g.sessions.length > 0);
  }, [sessions]);

  if (!isOpen) return null;

  return (
    <aside className="w-72 h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900">Lịch sử chat</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {sessions.length} cuộc hội thoại với {agent.name}
        </p>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-2">
        {groupedSessions.length > 0 ? (
          groupedSessions.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="text-xs font-medium text-gray-500 uppercase px-2 mb-2">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.sessions.map((session) => (
                  <SessionItem
                    key={session.id}
                    session={session}
                    isActive={session.id === activeSessionId}
                    onSelect={() => onSelectSession(session.id)}
                    onDelete={() => onDeleteSession(session.id)}
                    agentColor={agent.color}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <span className="text-3xl mb-2">💬</span>
            <p className="text-sm">Chưa có cuộc hội thoại nào</p>
            <p className="text-xs mt-1">Bắt đầu chat để lưu lịch sử</p>
          </div>
        )}
      </div>
    </aside>
  );
});

// Individual session item
function SessionItem({
  session,
  isActive,
  onSelect,
  onDelete,
  agentColor,
}: {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  agentColor: string;
}) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "group relative px-3 py-2.5 rounded-lg cursor-pointer",
        "transition-all duration-200",
        isActive
          ? "bg-white shadow-sm border border-gray-200"
          : "hover:bg-white hover:shadow-sm"
      )}
    >
      {/* Title */}
      <h3
        className={cn(
          "text-sm font-medium truncate pr-6",
          isActive ? agentColor : "text-gray-800"
        )}
      >
        {session.title}
      </h3>

      {/* Preview */}
      <p className="text-xs text-gray-500 truncate mt-0.5">{session.preview}</p>

      {/* Meta */}
      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
        <span>{formatTime(session.timestamp)}</span>
        <span>•</span>
        <span>{session.messageCount} tin nhắn</span>
      </div>

      {/* Delete Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className={cn(
          "absolute right-2 top-2 p-1 rounded",
          "opacity-0 group-hover:opacity-100",
          "text-gray-400 hover:text-red-500 hover:bg-red-50",
          "transition-all"
        )}
      >
        ×
      </button>
    </div>
  );
}

// Format timestamp
function formatTime(date: Date): string {
  const d = new Date(date);
  return d.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
