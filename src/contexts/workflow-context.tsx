"use client";

// ============================================
// UNIFIED WORKFLOW CONTEXT
// Single AI with 5 Modes in continuous conversation
// When user switches mode, AI keeps context and data, only changes processing
// ============================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type {
  ModeType,
  UnifiedWorkflowState,
  InsightData,
  MatrixData,
  ScriptData,
  DirectorData,
  StyleData,
  ChatMessage,
  IPProfile,
} from "@/types";

// Generate unique ID combining timestamp + random string
const generateUniqueId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

// Default empty state
const DEFAULT_STATE: UnifiedWorkflowState = {
  currentMode: "insight",
  completedSteps: [],
  insightData: null,
  matrixData: null,
  scriptData: null,
  directorData: null,
  styleData: null,
  messages: [],
};

interface WorkflowContextType {
  state: UnifiedWorkflowState;

  // Mode management - does NOT reset conversation
  switchMode: (mode: ModeType) => void;
  getCurrentMode: () => ModeType;

  // Data update functions
  updateInsightData: (data: Partial<InsightData>) => void;
  updateMatrixData: (data: Partial<MatrixData>) => void;
  updateScriptData: (data: Partial<ScriptData>) => void;
  updateDirectorData: (data: Partial<DirectorData>) => void;
  updateStyleData: (data: Partial<StyleData>) => void;

  // Insight confirmation
  confirmInsight: () => void;

  // Matrix selection
  selectIdea: (
    ideaNumber: number,
    title: string,
    category: "traffic" | "conversion" | "branding"
  ) => void;

  // Message management
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  updateLastMessage: (content: string, isStreaming: boolean) => void;
  getMessages: () => ChatMessage[];

  // Completed steps
  markStepCompleted: (step: ModeType) => void;
  isStepCompleted: (step: ModeType) => boolean;

  // Full context for API
  getFullContext: () => string;

  // Reset
  clearAll: () => void;
  clearMessages: () => void;

  // Legacy compatibility
  setInsight: (data: InsightData) => void;
  setMatrix: (data: MatrixData) => void;
  setScript: (data: ScriptData) => void;
  setDirector: (data: DirectorData) => void;
  setStyle: (data: StyleData) => void;
}

const WorkflowContext = createContext<WorkflowContextType | null>(null);

const STORAGE_KEY = "ai-mentor-unified-workflow";

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UnifiedWorkflowState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Restore Date objects for messages
        if (parsed.messages) {
          parsed.messages = parsed.messages.map((m: ChatMessage) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          }));
        }
        setState({ ...DEFAULT_STATE, ...parsed });
      }
    } catch (err) {
      console.error("Failed to load workflow state:", err);
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        console.error("Failed to save workflow state:", err);
      }
    }
  }, [state, isHydrated]);

  // Switch mode without resetting conversation
  const switchMode = useCallback((mode: ModeType) => {
    setState((prev) => ({
      ...prev,
      currentMode: mode,
    }));
  }, []);

  const getCurrentMode = useCallback(() => {
    return state.currentMode;
  }, [state.currentMode]);

  // Data update functions
  const updateInsightData = useCallback((data: Partial<InsightData>) => {
    setState((prev) => ({
      ...prev,
      insightData: prev.insightData
        ? { ...prev.insightData, ...data }
        : ({
            summary: "",
            positioning: "",
            audience: "",
            painPoints: [],
            desires: [],
            marketInsights: [],
            competitorMistakes: [],
            strategy: "",
            userConfirmed: false,
            ...data,
          } as InsightData),
    }));
  }, []);

  const updateMatrixData = useCallback((data: Partial<MatrixData>) => {
    setState((prev) => ({
      ...prev,
      matrixData: prev.matrixData
        ? { ...prev.matrixData, ...data }
        : ({
            trafficIdeas: [],
            conversionIdeas: [],
            brandingIdeas: [],
            selectedIdea: null,
            selectedIdeaTitle: null,
            selectedIdeaCategory: null,
            ...data,
          } as MatrixData),
    }));
  }, []);

  const updateScriptData = useCallback((data: Partial<ScriptData>) => {
    setState((prev) => ({
      ...prev,
      scriptData: prev.scriptData
        ? { ...prev.scriptData, ...data }
        : ({
            title: "",
            duration: 45,
            formula: "PSR",
            category: "",
            scenes: [],
            fullScript: "",
            analysis: "",
            ...data,
          } as ScriptData),
    }));
  }, []);

  const updateDirectorData = useCallback((data: Partial<DirectorData>) => {
    setState((prev) => ({
      ...prev,
      directorData: prev.directorData
        ? { ...prev.directorData, ...data }
        : ({
            storyboard: "",
            equipment: [],
            tips: [],
            scenes: [],
            ...data,
          } as DirectorData),
    }));
  }, []);

  const updateStyleData = useCallback((data: Partial<StyleData>) => {
    setState((prev) => ({
      ...prev,
      styleData: prev.styleData
        ? { ...prev.styleData, ...data }
        : ({
            kolReference: "",
            originalScript: "",
            styledScript: "",
            styleNotes: "",
            ...data,
          } as StyleData),
    }));
  }, []);

  // Insight confirmation
  const confirmInsight = useCallback(() => {
    setState((prev) => ({
      ...prev,
      insightData: prev.insightData
        ? { ...prev.insightData, userConfirmed: true }
        : null,
      completedSteps: prev.completedSteps.includes("insight")
        ? prev.completedSteps
        : [...prev.completedSteps, "insight"],
    }));
  }, []);

  // Matrix selection
  const selectIdea = useCallback(
    (
      ideaNumber: number,
      title: string,
      category: "traffic" | "conversion" | "branding"
    ) => {
      setState((prev) => ({
        ...prev,
        matrixData: prev.matrixData
          ? {
              ...prev.matrixData,
              selectedIdea: ideaNumber,
              selectedIdeaTitle: title,
              selectedIdeaCategory: category,
            }
          : null,
        completedSteps: prev.completedSteps.includes("matrix")
          ? prev.completedSteps
          : [...prev.completedSteps, "matrix"],
      }));
    },
    []
  );

  // Message management
  const addMessage = useCallback(
    (message: Omit<ChatMessage, "id" | "timestamp">) => {
      const newMessage: ChatMessage = {
        ...message,
        id: generateUniqueId(),
        timestamp: new Date(),
        mode: message.mode || state.currentMode,
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, newMessage],
      }));
    },
    [state.currentMode]
  );

  const updateLastMessage = useCallback(
    (content: string, isStreaming: boolean) => {
      setState((prev) => {
        const messages = [...prev.messages];
        const lastIndex = messages.length - 1;
        if (lastIndex >= 0) {
          messages[lastIndex] = {
            ...messages[lastIndex],
            content,
            isStreaming,
          };
        }
        return { ...prev, messages };
      });
    },
    []
  );

  const getMessages = useCallback(() => {
    return state.messages;
  }, [state.messages]);

  // Completed steps management
  const markStepCompleted = useCallback((step: ModeType) => {
    setState((prev) => ({
      ...prev,
      completedSteps: prev.completedSteps.includes(step)
        ? prev.completedSteps
        : [...prev.completedSteps, step],
    }));
  }, []);

  const isStepCompleted = useCallback(
    (step: ModeType) => {
      return state.completedSteps.includes(step);
    },
    [state.completedSteps]
  );

  // Get full context for API - includes all data from previous steps
  const getFullContext = useCallback(() => {
    let context = "";

    // Add insight data if available
    if (state.insightData) {
      context += `
## DỮ LIỆU INSIGHT ĐÃ PHÂN TÍCH ${state.insightData.userConfirmed ? "(✅ ĐÃ XÁC NHẬN)" : "(⏳ CHƯA XÁC NHẬN)"}
- Định vị IP: ${state.insightData.positioning || "Chưa có"}
- Chân dung khán giả: ${state.insightData.audience || "Chưa có"}
- Nỗi đau: ${state.insightData.painPoints.join(", ") || "Chưa có"}
- Khao khát: ${state.insightData.desires.join(", ") || "Chưa có"}
- Nhận định thị trường: ${state.insightData.marketInsights.join("; ") || "Chưa có"}
- Sai lầm đối thủ: ${state.insightData.competitorMistakes.join("; ") || "Chưa có"}
- Chiến lược: ${state.insightData.strategy || "Chưa có"}
- Tóm tắt insight: ${state.insightData.summary || "Chưa có"}
`;
    }

    // Add matrix data if available
    if (state.matrixData) {
      context += `
## DỮ LIỆU MA TRẬN Ý TƯỞNG
- Số ý tưởng Lưu lượng: ${state.matrixData.trafficIdeas.length}
- Số ý tưởng Chuyển đổi: ${state.matrixData.conversionIdeas.length}
- Số ý tưởng Nhân hiệu: ${state.matrixData.brandingIdeas.length}
`;
      if (state.matrixData.selectedIdea) {
        context += `- ✅ Ý TƯỞNG ĐÃ CHỌN: Số ${state.matrixData.selectedIdea} - "${state.matrixData.selectedIdeaTitle}" (Nhóm: ${state.matrixData.selectedIdeaCategory})
`;
      }
    }

    // Add script data if available
    if (state.scriptData && state.scriptData.fullScript) {
      context += `
## DỮ LIỆU KỊCH BẢN ĐÃ VIẾT
- Tiêu đề: ${state.scriptData.title}
- Thời lượng: ${state.scriptData.duration} giây
- Công thức: ${state.scriptData.formula}
- Số cảnh: ${state.scriptData.scenes.length}
`;
    }

    // Add director data if available
    if (state.directorData && state.directorData.storyboard) {
      context += `
## DỮ LIỆU STORYBOARD ĐÃ TẠO
- Số thiết bị cần: ${state.directorData.equipment.length}
- Số tips: ${state.directorData.tips.length}
`;
    }

    // Add completed steps
    context += `
## TRẠNG THÁI QUY TRÌNH
- Bước hiện tại: ${state.currentMode.toUpperCase()}
- Các bước đã hoàn thành: ${state.completedSteps.join(", ") || "Chưa có"}
`;

    return context;
  }, [state]);

  // Reset functions
  const clearAll = useCallback(() => {
    setState(DEFAULT_STATE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const clearMessages = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: [],
    }));
  }, []);

  // Legacy setters for backward compatibility
  const setInsight = useCallback((data: InsightData) => {
    setState((prev) => ({
      ...prev,
      insightData: data,
    }));
  }, []);

  const setMatrix = useCallback((data: MatrixData) => {
    setState((prev) => ({
      ...prev,
      matrixData: data,
    }));
  }, []);

  const setScript = useCallback((data: ScriptData) => {
    setState((prev) => ({
      ...prev,
      scriptData: data,
    }));
  }, []);

  const setDirector = useCallback((data: DirectorData) => {
    setState((prev) => ({
      ...prev,
      directorData: data,
    }));
  }, []);

  const setStyle = useCallback((data: StyleData) => {
    setState((prev) => ({
      ...prev,
      styleData: data,
    }));
  }, []);

  return (
    <WorkflowContext.Provider
      value={{
        state,
        switchMode,
        getCurrentMode,
        updateInsightData,
        updateMatrixData,
        updateScriptData,
        updateDirectorData,
        updateStyleData,
        confirmInsight,
        selectIdea,
        addMessage,
        updateLastMessage,
        getMessages,
        markStepCompleted,
        isStepCompleted,
        getFullContext,
        clearAll,
        clearMessages,
        setInsight,
        setMatrix,
        setScript,
        setDirector,
        setStyle,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error("useWorkflow must be used within WorkflowProvider");
  }
  return context;
}
