"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type {
  WorkflowState,
  InsightOutput,
  MatrixOutput,
  ScriptOutput,
  DirectorOutput,
  StyleOutput,
} from "@/types";

interface WorkflowContextType {
  state: WorkflowState;
  setInsight: (data: InsightOutput) => void;
  setMatrix: (data: MatrixOutput) => void;
  setScript: (data: ScriptOutput) => void;
  setDirector: (data: DirectorOutput) => void;
  setStyle: (data: StyleOutput) => void;
  clearAll: () => void;
}

const WorkflowContext = createContext<WorkflowContextType | null>(null);

const STORAGE_KEY = "ai-video-workflow";

export function WorkflowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkflowState>({});
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState(JSON.parse(saved));
      }
    } catch {
      // Ignore localStorage errors
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore localStorage errors
      }
    }
  }, [state, isHydrated]);

  const setInsight = useCallback((data: InsightOutput) => {
    setState((prev) => ({ ...prev, insight: data }));
  }, []);

  const setMatrix = useCallback((data: MatrixOutput) => {
    setState((prev) => ({ ...prev, matrix: data }));
  }, []);

  const setScript = useCallback((data: ScriptOutput) => {
    setState((prev) => ({ ...prev, script: data }));
  }, []);

  const setDirector = useCallback((data: DirectorOutput) => {
    setState((prev) => ({ ...prev, director: data }));
  }, []);

  const setStyle = useCallback((data: StyleOutput) => {
    setState((prev) => ({ ...prev, style: data }));
  }, []);

  const clearAll = useCallback(() => {
    setState({});
  }, []);

  return (
    <WorkflowContext.Provider
      value={{
        state,
        setInsight,
        setMatrix,
        setScript,
        setDirector,
        setStyle,
        clearAll,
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
