"use client";

// Three column responsive layout for AI MENTOR Content OS
// Desktop: 3 columns (sidebar 250px + chat flex + preview 400px)
// Tablet: 2 columns (sidebar + chat/preview stacked)
// Mobile: Single view with tab switching

import { useState, useEffect, createContext, useContext } from "react";
import { cn } from "@/lib/utils";
import type { LayoutState } from "@/types";

interface ThreeColumnLayoutProps {
  sidebar: React.ReactNode;
  chat: React.ReactNode;
  preview: React.ReactNode;
  header?: React.ReactNode;
}

interface LayoutContextValue {
  layout: LayoutState;
  toggleSidebar: () => void;
  togglePreview: () => void;
  switchMobileView: (view: "chat" | "preview") => void;
  isMobile: boolean;
  isTablet: boolean;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export function useLayout() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within ThreeColumnLayout");
  }
  return context;
}

export function ThreeColumnLayout({
  sidebar,
  chat,
  preview,
  header,
}: ThreeColumnLayoutProps) {
  const [layout, setLayout] = useState<LayoutState>({
    sidebarCollapsed: false,
    previewVisible: true,
    mobileView: "chat",
  });

  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    setLayout((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  };

  const togglePreview = () => {
    setLayout((prev) => ({ ...prev, previewVisible: !prev.previewVisible }));
  };

  const switchMobileView = (view: "chat" | "preview") => {
    setLayout((prev) => ({ ...prev, mobileView: view }));
  };

  const contextValue: LayoutContextValue = {
    layout,
    toggleSidebar,
    togglePreview,
    switchMobileView,
    isMobile,
    isTablet,
  };

  // Mobile layout - single view with tabs
  if (isMobile) {
    return (
      <LayoutContext.Provider value={contextValue}>
        <div className="flex h-screen flex-col bg-gray-50">
          {header}

          {/* Mobile tabs */}
          <div className="flex border-b border-gray-200 bg-white">
            <button
              onClick={() => switchMobileView("chat")}
              className={cn(
                "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                layout.mobileView === "chat"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              💬 Chat
            </button>
            <button
              onClick={() => switchMobileView("preview")}
              className={cn(
                "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                layout.mobileView === "preview"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              📝 Preview
            </button>
          </div>

          {/* Mobile content */}
          <div className="flex-1 overflow-hidden">
            {layout.mobileView === "chat" ? chat : preview}
          </div>
        </div>
      </LayoutContext.Provider>
    );
  }

  // Tablet layout - 2 columns with stacked chat/preview
  if (isTablet) {
    return (
      <LayoutContext.Provider value={contextValue}>
        <div className="flex h-screen flex-col bg-gray-50">
          {header}
          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <aside
              className={cn(
                "flex-shrink-0 border-r border-gray-200 bg-white transition-all duration-300",
                layout.sidebarCollapsed ? "w-16" : "w-60"
              )}
            >
              {sidebar}
            </aside>

            {/* Main area - chat + preview stacked */}
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-auto">{chat}</div>
              {layout.previewVisible && (
                <div className="h-1/3 min-h-[200px] border-t border-gray-200 overflow-auto">
                  {preview}
                </div>
              )}
            </div>
          </div>
        </div>
      </LayoutContext.Provider>
    );
  }

  // Desktop layout - 3 columns
  return (
    <LayoutContext.Provider value={contextValue}>
      <div className="flex h-screen flex-col bg-gray-50">
        {header}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar */}
          <aside
            className={cn(
              "flex-shrink-0 border-r border-gray-200 bg-white transition-all duration-300",
              layout.sidebarCollapsed ? "w-16" : "w-[250px]"
            )}
          >
            {sidebar}
          </aside>

          {/* Chat Area */}
          <main className="flex-1 overflow-hidden">{chat}</main>

          {/* Preview Panel */}
          {layout.previewVisible && (
            <aside className="w-[400px] flex-shrink-0 border-l border-gray-200 bg-white overflow-auto">
              {preview}
            </aside>
          )}
        </div>
      </div>
    </LayoutContext.Provider>
  );
}
