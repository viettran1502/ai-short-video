"use client";

// AI MENTOR - Content OS Dashboard
// Main page showing all AI agents in a grid layout
// Users can filter by category and click to start chat

import { useState, useMemo, useCallback } from "react";
import { DashboardHeader, CategorySidebar, AgentCard } from "@/components/dashboard";
import { WorkflowProvider } from "@/contexts/workflow-context";
import { IPProfileProvider } from "@/contexts/ip-profile-context";
import {
  getAgentsByCategory,
  type CategoryId,
} from "@/lib/agents/agents-config";

// Dashboard content with agent grid
function DashboardContent() {
  // Default to "script" category (the only active category)
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("script");
  const [searchQuery, setSearchQuery] = useState("");

  // Get filtered agents based on category and search
  const filteredAgents = useMemo(() => {
    let agents = getAgentsByCategory(selectedCategory);

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      agents = agents.filter(
        (agent) =>
          agent.name.toLowerCase().includes(query) ||
          agent.description.toLowerCase().includes(query)
      );
    }

    return agents;
  }, [selectedCategory, searchQuery]);

  // Handle category change
  const handleCategoryChange = useCallback((category: CategoryId) => {
    setSelectedCategory(category);
  }, []);

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <DashboardHeader onSearch={handleSearch} />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Category Sidebar */}
        <CategorySidebar
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
        />

        {/* Agent Grid */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Section Header */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {getCategoryName(selectedCategory)}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {filteredAgents.length} agents có sẵn
            </p>
          </div>

          {/* Grid */}
          {filteredAgents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredAgents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <span className="text-4xl mb-4">🔍</span>
              <p className="text-lg font-medium">Không tìm thấy agent</p>
              <p className="text-sm mt-1">
                Thử tìm kiếm với từ khóa khác
              </p>
            </div>
          )}

          {/* Quick Start Section */}
          <section className="mt-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              🚀 Bắt đầu nhanh
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <QuickStartCard
                icon="📝"
                title="Viết kịch bản đầu tiên"
                description="Tạo kịch bản video theo phễu 7-7-6"
                agentId="script-writer"
              />
              <QuickStartCard
                icon="🔥"
                title="Tìm ý tưởng viral"
                description="Nhận 20 ý tưởng video theo phễu marketing"
                agentId="viral-finder"
              />
              <QuickStartCard
                icon="🎣"
                title="Tối ưu Hook 3 giây"
                description="Viết câu mở đầu gây sốc"
                agentId="hook-optimizer"
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

// Quick start card component
function QuickStartCard({
  icon,
  title,
  description,
  agentId,
}: {
  icon: string;
  title: string;
  description: string;
  agentId: string;
}) {
  return (
    <a
      href={`/agent/${agentId}`}
      className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all group"
    >
      <span className="text-2xl">{icon}</span>
      <div>
        <h4 className="font-medium text-gray-900 group-hover:text-purple-700 transition-colors">
          {title}
        </h4>
        <p className="text-sm text-gray-500 mt-0.5">{description}</p>
      </div>
    </a>
  );
}

// Get category display name
function getCategoryName(categoryId: CategoryId): string {
  const names: Record<CategoryId, string> = {
    popular: "Đang được ưa chuộng",
    script: "Biên kịch video ngắn",
    facebook: "Chuyên cho Facebook",
    store: "Cửa hàng truyền thống",
    livestream: "Lập kế hoạch Livestream",
    "food-beauty": "Ngành Food & Beauty",
  };
  return names[categoryId] || categoryId;
}

// Page export with providers
export default function Home() {
  return (
    <WorkflowProvider>
      <IPProfileProvider>
        <DashboardContent />
      </IPProfileProvider>
    </WorkflowProvider>
  );
}
