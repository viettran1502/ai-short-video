import { streamDeepseek, streamDeepseekWithHistory } from "@/lib/deepseek-client";
import { streamGeminiWithHistory } from "@/lib/gemini-client";
import { getPromptForMode, type ModeInput } from "@/lib/prompts";
import { buildUnifiedPrompt } from "@/lib/prompts/unified-prompt";
import type { ModeType, IPProfile, UnifiedWorkflowState, ChatMessage } from "@/types";

// Supported AI models
export type AIModel = "deepseek" | "gemini";

export const runtime = "nodejs";

// Legacy request body (for backward compatibility)
interface LegacyRequestBody {
  mode: ModeType;
  input: ModeInput;
}

// Unified request body with full workflow state
interface UnifiedRequestBody {
  message: string;
  ipProfile: IPProfile;
  workflowState: UnifiedWorkflowState;
}

// Agent-based request body (new workspace format)
interface AgentRequestBody {
  message: string;
  agentId: string;
  systemPrompt: string;
  ipProfile?: IPProfile;
  messages?: ChatMessage[];
  model?: AIModel; // Selected AI model (deepseek or gemini)
}

type RequestBody = LegacyRequestBody | UnifiedRequestBody | AgentRequestBody;

// Check if request is using unified format
function isUnifiedRequest(body: RequestBody): body is UnifiedRequestBody {
  return "message" in body && "workflowState" in body;
}

// Check if request is using agent format
function isAgentRequest(body: RequestBody): body is AgentRequestBody {
  return "message" in body && "agentId" in body && "systemPrompt" in body;
}

// Build default IPProfile for legacy requests
function getDefaultIPProfile(): IPProfile {
  return {
    name: "",
    industry: "",
    mainProduct: "",
    priceRange: "",
    location: "",
    customerAge: "",
    customerGender: "",
    mainPainPoint: "",
    mainDesire: "",
    tone: "friendly",
    catchphrases: [],
  };
}

// Check API key based on model
function validateApiKey(model: AIModel): { valid: boolean; error?: string } {
  if (model === "gemini") {
    if (!process.env.GEMINI_API_KEY) {
      return { valid: false, error: "Gemini API key not configured" };
    }
  } else {
    if (!process.env.DEEPSEEK_API_KEY) {
      return { valid: false, error: "Deepseek API key not configured" };
    }
  }
  return { valid: true };
}

export async function POST(req: Request) {
  try {
    const body: RequestBody = await req.json();

    // Get model from agent request or default to deepseek
    const selectedModel: AIModel = isAgentRequest(body) ? (body.model || "deepseek") : "deepseek";

    // Check API key based on model
    const keyCheck = validateApiKey(selectedModel);
    if (!keyCheck.valid) {
      return new Response(
        JSON.stringify({ error: keyCheck.error }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const encoder = new TextEncoder();

    if (isAgentRequest(body)) {
      // AGENT WORKSPACE: Chat with specific agent
      const { message, systemPrompt, ipProfile, messages: historyMessages, model } = body;
      const useGemini = model === "gemini";

      // Build system prompt with IP profile context if available
      let fullSystemPrompt = systemPrompt;
      if (ipProfile && ipProfile.name) {
        fullSystemPrompt += `\n\n## THÔNG TIN IP CỦA NGƯỜI DÙNG:
- Tên/Thương hiệu: ${ipProfile.name}
- Ngành hàng: ${ipProfile.industry}
- Sản phẩm chính: ${ipProfile.mainProduct}
- Phân khúc giá: ${ipProfile.priceRange}
- Địa điểm: ${ipProfile.location}
- Độ tuổi khách hàng: ${ipProfile.customerAge}
- Giới tính khách hàng: ${ipProfile.customerGender}
- Nỗi đau chính: ${ipProfile.mainPainPoint}
- Khao khát chính: ${ipProfile.mainDesire}
- Tone giọng: ${ipProfile.tone}
- Catchphrases: ${ipProfile.catchphrases?.join(", ") || "Chưa có"}`;
      }

      // Build messages array with history
      const msgHistory = (historyMessages || [])
        .slice(-10)
        .map((m: ChatMessage) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

      // Add current user message
      const apiMessages = [
        ...msgHistory,
        { role: "user" as const, content: message },
      ];

      // Select streaming function based on model
      const streamFunction = useGemini ? streamGeminiWithHistory : streamDeepseekWithHistory;

      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamFunction({
              systemPrompt: fullSystemPrompt,
              messages: apiMessages,
              maxTokens: 6000,
            })) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
              );
            }
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          } catch (error) {
            const errMsg =
              error instanceof Error ? error.message : "Lỗi không xác định";
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: `Lỗi: ${errMsg}` })}\n\n`
              )
            );
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } else if (isUnifiedRequest(body)) {
      // UNIFIED WORKFLOW: Full context injection
      const { message, ipProfile, workflowState } = body;

      // Build unified system prompt with full context
      const systemPrompt = buildUnifiedPrompt(
        ipProfile || getDefaultIPProfile(),
        workflowState
      );

      // Build messages array with history (last 10 messages)
      const historyMessages = workflowState.messages
        .slice(-10)
        .map((m: ChatMessage) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

      // Add current user message
      const messages = [
        ...historyMessages,
        { role: "user" as const, content: message },
      ];

      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamDeepseekWithHistory({
              systemPrompt,
              messages,
              maxTokens: 6000,
            })) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
              );
            }
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Lỗi không xác định";
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: `Lỗi: ${message}` })}\n\n`
              )
            );
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } else {
      // LEGACY MODE: For backward compatibility
      const { mode, input } = body;

      // Validate mode
      const validModes: ModeType[] = ["insight", "matrix", "script", "director", "style"];
      if (!validModes.includes(mode)) {
        return new Response(JSON.stringify({ error: "Invalid mode" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const prompts = getPromptForMode(mode, input);

      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamDeepseek({
              systemPrompt: prompts.systemPrompt,
              userPrompt: prompts.userPrompt,
            })) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
              );
            }
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Lỗi không xác định";
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: `Lỗi: ${message}` })}\n\n`
              )
            );
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
}
