"use client";

// Dashboard header component
// Shows app title, search, and user actions

import { memo, useState } from "react";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  onSearch?: (query: string) => void;
}

export const DashboardHeader = memo(function DashboardHeader({
  onSearch,
}: DashboardHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo & App Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white text-lg font-bold">
            AI
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">AI MENTOR</h1>
            <p className="text-xs text-gray-500">Content OS</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Tìm kiếm AI agent..."
              className={cn(
                "w-full pl-10 pr-4 py-2.5 rounded-xl",
                "border border-gray-200 bg-gray-50",
                "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent",
                "text-sm placeholder:text-gray-400"
              )}
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* History Button */}
          <button
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl",
              "bg-gray-100 hover:bg-gray-200 transition-colors",
              "text-sm text-gray-700"
            )}
          >
            <span>📜</span>
            <span>Lịch sử</span>
          </button>

          {/* Settings Button */}
          <button
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              "bg-gray-100 hover:bg-gray-200 transition-colors",
              "text-gray-600"
            )}
          >
            ⚙️
          </button>
        </div>
      </div>
    </header>
  );
});
