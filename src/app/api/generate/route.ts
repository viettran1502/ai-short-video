import { streamDeepseek } from "@/lib/deepseek-client";
import { getPromptForMode, type ModeInput } from "@/lib/prompts";
import type { ModeType } from "@/types";

export const runtime = "nodejs";

interface RequestBody {
  mode: ModeType;
  input: ModeInput;
}

export async function POST(req: Request) {
  try {
    const body: RequestBody = await req.json();
    const { mode, input } = body;

    // Validate mode
    const validModes: ModeType[] = ["insight", "matrix", "script", "director", "style"];
    if (!validModes.includes(mode)) {
      return new Response(JSON.stringify({ error: "Invalid mode" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check API key
    if (!process.env.DEEPSEEK_API_KEY) {
      return new Response(
        JSON.stringify({ error: "API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const { systemPrompt, userPrompt } = getPromptForMode(mode, input);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamDeepseek({
            systemPrompt,
            userPrompt,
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
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
}
