"use client";

// Category sidebar for filtering agents
// Shows list of categories with icons and selection state
// Coming soon categories are disabled with gray styling and badge

import { memo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { CATEGORIES, type CategoryId } from "@/lib/agents/agents-config";

interface CategorySidebarProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export const CategorySidebar = memo(function CategorySidebar({
  selectedCategory,
  onSelectCategory,
}: CategorySidebarProps) {
  // Handle category click - only allow active categories
  const handleCategoryClick = useCallback(
    (categoryId: CategoryId, isComingSoon: boolean) => {
      if (isComingSoon) return;
      onSelectCategory(categoryId);
    },
    [onSelectCategory]
  );

  return (
    <aside className="w-64 h-full bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-3">
        Danh mục
      </h2>

      <nav className="space-y-1">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.id;
          const isComingSoon = category.comingSoon;

          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id, isComingSoon)}
              disabled={isComingSoon}
              title={isComingSoon ? "Tính năng đang phát triển" : undefined}
              className={cn(
                "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left",
                "transition-all duration-200",
                // Coming soon styling
                isComingSoon && "cursor-not-allowed opacity-60",
                // Selected styling (only for active categories)
                isSelected && !isComingSoon && "bg-purple-100 text-purple-700 font-medium",
                // Default styling for active categories
                !isSelected && !isComingSoon && "text-gray-900 hover:bg-gray-100",
                // Coming soon text color
                isComingSoon && "text-gray-400"
              )}
            >
              <span className={cn("text-lg", isComingSoon && "opacity-50")}>
                {category.icon}
              </span>
              <span className="text-sm flex-1">{category.name}</span>
              {/* Coming soon badge */}
              {isComingSoon && (
                <span className="text-[10px] px-1.5 py-0.5 bg-gray-200 text-gray-500 rounded-full">
                  Soon
                </span>
              )}
              {/* Selected indicator */}
              {isSelected && !isComingSoon && (
                <span className="h-2 w-2 rounded-full bg-purple-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Stats */}
      <div className="mt-8 p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
        <h3 className="text-sm font-semibold text-gray-800 mb-2">
          💡 Gợi ý hôm nay
        </h3>
        <p className="text-xs text-gray-600 leading-relaxed">
          Thử sử dụng &quot;Viết kịch bản video&quot; để tạo nội dung thu hút khách hàng mới!
        </p>
      </div>
    </aside>
  );
});
