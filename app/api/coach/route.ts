// The AI coach. Runs only on the server, so the API key never reaches the phone.
// Sends Claude: the rules + checked content (cached), the owner's ids-only profile, and the cleaned chat.
// Nothing is stored or logged. Replies stream back as plain text.
import Anthropic from "@anthropic-ai/sdk";
import { cleanConversation, COACH_SIGNAL, optionsContext, ownerContext } from "@/lib/coach";
import { takeCoachRequest } from "@/lib/coachLimits";
import { coachInstructions } from "@/lib/coachPrompt";
import { lessonTitles, optionsWords, programmes, questions, readiness } from "@/lib/content";

/** Models that accept server-side refusal fallbacks (see the Claude API docs). */
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1", "claude-opus-5"]);

const plain = (text: string, status = 200) =>
  new Response(text, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

export async function POST(req: Request) {
  // Only our own pages may call this.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return plain("", 403);

  const model = process.env.ANTHROPIC_MODEL;
  if (!process.env.ANTHROPIC_API_KEY || !model) return plain(COACH_SIGNAL.resting, 503);

  let body: { messages?: unknown; profile?: unknown };
  try {
    body = await req.json();
  } catch {
    return plain("", 400);
  }
  const chat = cleanConversation(body.messages);
  if (!chat.ok) return chat.reason === "limit" ? plain(COACH_SIGNAL.limit, 429) : plain("", 400);

  // A rough per-device key for the hourly limit: never stored beyond this server's memory, never logged.
  const device = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!takeCoachRequest(device)) return plain(COACH_SIGNAL.limit, 429);

  const client = new Anthropic();
  const useFallback = FALLBACK_MODELS.has(model);
  const stream = client.beta.messages.stream({
    model,
    max_tokens: 4000,
    output_config: { effort: "low" },
    ...(useFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    system: [
      { type: "text", text: coachInstructions, cache_control: { type: "ephemeral" } },
      {
        type: "text",
        text:
          ownerContext(body.profile, questions.questions, readiness, lessonTitles) +
          optionsContext(body.profile, questions.questions, readiness, programmes, optionsWords),
      },
    ],
    messages: chat.messages,
  });

  const encoder = new TextEncoder();
  const output = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode(COACH_SIGNAL.declined));
      } catch (error) {
        // Log only the kind of failure, never the conversation.
        const status = error instanceof Anthropic.APIError ? error.status : "network";
        console.error(`coach: request failed (${status})`);
        controller.enqueue(encoder.encode(COACH_SIGNAL.resting));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(output, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
