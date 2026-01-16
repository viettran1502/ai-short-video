// LocalStorage utilities for history management

const HISTORY_KEY = "video-script-history";
const MAX_ITEMS_PER_MODE = 10;

export interface HistoryItem {
  id: string;
  mode: string;
  input: Record<string, string>;
  output: string;
  createdAt: string;
}

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function addToHistory(
  item: Omit<HistoryItem, "id" | "createdAt">
): void {
  if (typeof window === "undefined") return;

  try {
    const history = getHistory();
    const newItem: HistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    // Keep only MAX_ITEMS_PER_MODE per mode
    const modeHistory = history
      .filter((h) => h.mode === item.mode)
      .slice(0, MAX_ITEMS_PER_MODE - 1);
    const otherHistory = history.filter((h) => h.mode !== item.mode);

    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify([newItem, ...modeHistory, ...otherHistory])
    );
  } catch {
    // Ignore storage errors
  }
}

export function getHistoryByMode(mode: string): HistoryItem[] {
  return getHistory().filter((h) => h.mode === mode);
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearHistoryByMode(mode: string): void {
  if (typeof window === "undefined") return;
  try {
    const history = getHistory();
    const filtered = history.filter((h) => h.mode !== mode);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors
  }
}
