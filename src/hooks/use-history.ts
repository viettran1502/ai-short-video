"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getHistoryByMode,
  addToHistory,
  clearHistoryByMode,
  type HistoryItem,
} from "@/lib/storage";

export function useHistory(mode: string) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load history on mount and mode change
  useEffect(() => {
    setIsHydrated(true);
    setItems(getHistoryByMode(mode));
  }, [mode]);

  const add = useCallback(
    (input: Record<string, string>, output: string) => {
      addToHistory({ mode, input, output });
      setItems(getHistoryByMode(mode));
    },
    [mode]
  );

  const clear = useCallback(() => {
    clearHistoryByMode(mode);
    setItems([]);
  }, [mode]);

  const refresh = useCallback(() => {
    setItems(getHistoryByMode(mode));
  }, [mode]);

  return {
    items: isHydrated ? items : [],
    add,
    clear,
    refresh,
    isHydrated,
  };
}
