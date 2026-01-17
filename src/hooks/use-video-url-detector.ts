// Hook to detect video URLs and fetch transcripts
// Supports YouTube, TikTok, X platforms via Supadata API

import { useState, useCallback, useMemo } from "react";

export type VideoPlatform = "youtube" | "tiktok" | "x";

export interface DetectedVideo {
  url: string;
  platform: VideoPlatform;
}

export interface TranscriptResult {
  success: boolean;
  platform: VideoPlatform;
  url: string;
  transcript: string;
  error?: string;
}

// URL patterns for supported platforms
const URL_PATTERNS: Record<VideoPlatform, RegExp> = {
  youtube: /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/,
  tiktok: /tiktok\.com\/@[^/]+\/video\/(\d+)|tiktok\.com\/t\/([a-zA-Z0-9]+)/,
  x: /(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/,
};

// Platform display info
export const PLATFORM_INFO: Record<VideoPlatform, { icon: string; name: string; color: string }> = {
  youtube: { icon: "▶", name: "YouTube", color: "text-red-600" },
  tiktok: { icon: "♪", name: "TikTok", color: "text-gray-900" },
  x: { icon: "𝕏", name: "X", color: "text-gray-900" },
};

// Detect video URL from text input
function detectVideoUrl(text: string): DetectedVideo | null {
  // Find first URL in text
  const urlMatch = text.match(/https?:\/\/[^\s]+/);
  if (!urlMatch) return null;

  const url = urlMatch[0];

  // Check each platform pattern
  for (const [platform, pattern] of Object.entries(URL_PATTERNS)) {
    if (pattern.test(url)) {
      return { url, platform: platform as VideoPlatform };
    }
  }

  return null;
}

// Main hook
export function useVideoUrlDetector(agentId: string) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only enable for script-rewriter agent
  const isEnabled = agentId === "script-rewriter";

  // Detect URL from input text
  const detectUrl = useCallback(
    (text: string): DetectedVideo | null => {
      if (!isEnabled) return null;
      return detectVideoUrl(text);
    },
    [isEnabled]
  );

  // Fetch transcript from API
  const fetchTranscript = useCallback(
    async (videoUrl: string): Promise<TranscriptResult | null> => {
      if (!isEnabled) return null;

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/transcript?url=${encodeURIComponent(videoUrl)}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Lỗi lấy transcript");
          return {
            success: false,
            platform: data.platform || "youtube",
            url: videoUrl,
            transcript: "",
            error: data.error,
          };
        }

        // Format transcript content
        let transcriptText = "";
        if (Array.isArray(data.transcript)) {
          // Structured transcript with timestamps
          transcriptText = data.transcript
            .map((item: { text?: string; content?: string }) => item.text || item.content || "")
            .join(" ");
        } else if (typeof data.transcript === "string") {
          transcriptText = data.transcript;
        } else if (data.transcript?.text) {
          transcriptText = data.transcript.text;
        }

        return {
          success: true,
          platform: data.platform,
          url: videoUrl,
          transcript: transcriptText,
        };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Lỗi kết nối";
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [isEnabled]
  );

  // Format transcript for AI to process
  const formatTranscriptMessage = useCallback(
    (result: TranscriptResult): string => {
      return `Transcript từ video:

${result.transcript}`;
    },
    []
  );

  return {
    isEnabled,
    isLoading,
    error,
    detectUrl,
    fetchTranscript,
    formatTranscriptMessage,
    clearError: useCallback(() => setError(null), []),
  };
}
