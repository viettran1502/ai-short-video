"use client";

import { useState, useCallback } from "react";
import type { ModeType } from "@/types";

interface UseStreamingReturn {
  generate: (mode: ModeType, input: Record<string, unknown>) => Promise<void>;
  isLoading: boolean;
  output: string;
  error: string | null;
  setOutput: (value: string) => void;
  reset: () => void;
}

export function useStreaming(): UseStreamingReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setOutput("");
    setError(null);
  }, []);

  const generate = useCallback(
    async (mode: ModeType, input: Record<string, unknown>) => {
      setIsLoading(true);
      setOutput("");
      setError(null);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, input }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        if (!response.body) {
          throw new Error("No response body");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ") && !trimmed.includes("[DONE]")) {
              try {
                const data = JSON.parse(trimmed.slice(6));
                if (data.content) {
                  setOutput((prev) => prev + data.content);
                }
                if (data.error) {
                  setError(data.error);
                }
              } catch {
                // Skip malformed JSON
              }
            }
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Lỗi không xác định";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { generate, isLoading, output, error, setOutput, reset };
}
