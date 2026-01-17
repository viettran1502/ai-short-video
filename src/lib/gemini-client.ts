// Gemini API client with streaming support

import { GoogleGenerativeAI } from "@google/generative-ai";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface StreamWithHistoryOptions {
  systemPrompt: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

// Stream with conversation history
export async function* streamGeminiWithHistory(
  options: StreamWithHistoryOptions
): AsyncGenerator<string> {
  const { systemPrompt, messages, temperature = 0.7, maxTokens = 2000 } = options;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    },
  });

  // Build chat history for Gemini format
  // System prompt goes first as a user message with model acknowledgment
  const geminiHistory: { role: "user" | "model"; parts: { text: string }[] }[] = [
    {
      role: "user",
      parts: [{ text: `[System Instructions]\n${systemPrompt}` }],
    },
    {
      role: "model",
      parts: [{ text: "Understood. I will follow these instructions." }],
    },
  ];

  // Add conversation history (excluding last user message)
  for (let i = 0; i < messages.length - 1; i++) {
    const msg = messages[i];
    geminiHistory.push({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    });
  }

  // Get the last user message
  const lastMessage = messages[messages.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    throw new Error("Last message must be from user");
  }

  try {
    const chat = model.startChat({
      history: geminiHistory,
    });

    const result = await chat.sendMessageStream(lastMessage.content);

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        yield text;
      }
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown Gemini error";
    throw new Error(`Gemini API error: ${errorMsg}`);
  }
}
