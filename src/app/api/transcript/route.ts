// Transcript API - Fetch video transcript from YouTube, TikTok, X
// Uses Supadata.ai API for multi-platform support

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SUPADATA_API_URL = "https://api.supadata.ai/v1/transcript";

// Supported video URL patterns
const URL_PATTERNS = {
  youtube: /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/,
  tiktok: /tiktok\.com\/@[^/]+\/video\/(\d+)|tiktok\.com\/t\/([a-zA-Z0-9]+)/,
  x: /(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/,
};

// Detect platform from URL
function detectPlatform(url: string): "youtube" | "tiktok" | "x" | null {
  if (URL_PATTERNS.youtube.test(url)) return "youtube";
  if (URL_PATTERNS.tiktok.test(url)) return "tiktok";
  if (URL_PATTERNS.x.test(url)) return "x";
  return null;
}

// Validate URL is supported
function isValidVideoUrl(url: string): boolean {
  return detectPlatform(url) !== null;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const videoUrl = searchParams.get("url");

    // Validate URL parameter
    if (!videoUrl) {
      return NextResponse.json(
        { error: "Missing 'url' parameter" },
        { status: 400 }
      );
    }

    // Check if URL is supported
    if (!isValidVideoUrl(videoUrl)) {
      return NextResponse.json(
        { error: "URL không hỗ trợ. Chỉ hỗ trợ YouTube, TikTok, X" },
        { status: 400 }
      );
    }

    // Check API key
    const apiKey = process.env.SUPADATA_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Supadata API key not configured" },
        { status: 500 }
      );
    }

    // Detect platform for response
    const platform = detectPlatform(videoUrl);

    // Call Supadata API
    const supadataUrl = new URL(SUPADATA_API_URL);
    supadataUrl.searchParams.set("url", videoUrl);
    supadataUrl.searchParams.set("text", "false"); // Get structured transcript
    supadataUrl.searchParams.set("lang", "vi"); // Prefer Vietnamese

    const response = await fetch(supadataUrl.toString(), {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");

      // Handle specific error cases
      if (response.status === 404) {
        return NextResponse.json(
          { error: "Không tìm thấy transcript cho video này" },
          { status: 404 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          { error: "Đã vượt quá giới hạn API. Vui lòng thử lại sau" },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: `Lỗi lấy transcript: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Format response
    return NextResponse.json({
      success: true,
      platform,
      url: videoUrl,
      transcript: data.content || data.transcript || data,
      lang: data.lang || "vi",
    });
  } catch (error) {
    console.error("Transcript API error:", error);
    return NextResponse.json(
      { error: "Lỗi server khi lấy transcript" },
      { status: 500 }
    );
  }
}
