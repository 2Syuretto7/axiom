import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { recordUsage } from "./store";

// One call function on the Anthropic Messages API, always streamed. Every call records its
// job, model, tokens and cost, whatever the outcome; losing the record never loses the reply.

export type Job =
  | "reply"
  | "intent"
  | "leak_check"
  | "read_photos"
  | "solve"
  | "check_working"
  | "mark_written"
  | "review_write_fast"
  | "review_solve_fast"
  | "review_write_slow";

type Effort = "low" | "medium" | "high";

type JobSettings = { model: string; effort: Effort; maxTokens: number; fallback: boolean };

export const OPUS = "claude-opus-5-5";
export const SONNET = "claude-sonnet-5-5";
export const HAIKU = "claude-haiku-5-5";

export const JOBS: Record<Job, JobSettings> = {
  reply: { model: OPUS, effort: "medium", maxTokens: 32_000, fallback: true },
  intent: { model: HAIKU, effort: "low", maxTokens: 1_000, fallback: false },
  leak_check: { model: SONNET, effort: "low", maxTokens: 4_000, fallback: true },
  read_photos: { model: OPUS, effort: "high", maxTokens: 16_000, fallback: true },
  solve: { model: OPUS, effort: "high", maxTokens: 32_000, fallback: true },
  check_working: { model: SONNET, effort: "medium", maxTokens: 4_000, fallback: true },
  mark_written: { model: OPUS, effort: "high", maxTokens: 32_000, fallback: true },
  review_write_fast: { model: OPUS, effort: "medium", maxTokens: 16_000, fallback: true },
  review_solve_fast: { model: SONNET, effort: "medium", maxTokens: 8_000, fallback: true },
  review_write_slow: { model: OPUS, effort: "high", maxTokens: 32_000, fallback: true },
};

/** Per million tokens, November 2026: input, output, cache read. Cache writes cost 1.25 × input. */
const PRICES: Record<string, [number, number, number]> = {
  [OPUS]: [4, 20, 0.2],
  [SONNET]: [2, 10, 0.1],
  [HAIKU]: [0.1, 0.5, 0.01],
};
const UNLISTED: [number, number, number] = [10, 50, 1];

export function costOf(model: string, usage: { input: number; output: number; cacheRead: number; cacheWrite: number }) {
  const [input, output, read] = PRICES[model] ?? UNLISTED;
  return (usage.input * input + usage.output * output + usage.cacheRead * read + usage.cacheWrite * input * 1.25) / 1e6;
}

export class RefusalError extends Error {
  name = "RefusalError";
}
export class CutOffError extends Error {
  name = "CutOffError";
}
export class OutageError extends Error {
  name = "OutageError";
}

export type CallInput = {
  job: Job;
  /** System blocks: the fixed instructions, then (optionally) the context. Both are cached. */
  system: string[];
  messages: Anthropic.Beta.BetaMessageParam[];
  /** A JSON schema for structured output. */
  schema?: Record<string, unknown>;
  /** Called with each piece of text as it is written. */
  onText?: (text: string) => void;
  /** Effort override (a proof question gets high). */
  effort?: Effort;
};

export type CallResult = { text: string };

/** The seam tests replace with recorded responses. */
export type Caller = (input: CallInput) => Promise<CallResult>;

let client: Anthropic | null = null;

export const hasApiKey = () => Boolean(process.env.ANTHROPIC_API_KEY);

export const callClaude: Caller = async (input) => {
  const settings = JOBS[input.job];
  client ??= new Anthropic({ maxRetries: 2 });
  const params = {
    model: settings.model,
    max_tokens: settings.maxTokens,
    system: input.system.map((text) => ({ type: "text" as const, text, cache_control: { type: "ephemeral" as const } })),
    messages: input.messages,
    output_config: {
      effort: input.effort ?? settings.effort,
      ...(input.schema ? { format: { type: "json_schema" as const, schema: input.schema } } : {}),
    },
    ...(settings.fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {}),
  };

  let message: Anthropic.Beta.BetaMessage;
  try {
    const stream = client.beta.messages.stream(params as unknown as Anthropic.Beta.MessageCreateParamsStreaming);
    if (input.onText) stream.on("text", (delta) => input.onText!(delta));
    message = await stream.finalMessage();
  } catch (error) {
    if (error instanceof RefusalError || error instanceof CutOffError) throw error;
    throw new OutageError(error instanceof Error ? error.name : "request failed");
  }

  const usage = {
    input: message.usage.input_tokens ?? 0,
    output: message.usage.output_tokens ?? 0,
    cacheRead: message.usage.cache_read_input_tokens ?? 0,
    cacheWrite: message.usage.cache_creation_input_tokens ?? 0,
  };
  try {
    await recordUsage({
      job: input.job,
      model: message.model,
      ...usage,
      cost: costOf(message.model, usage),
      requestId: (message as { _request_id?: string | null })._request_id ?? null,
    });
  } catch {
    // The meter is best effort.
  }

  if (message.stop_reason === "refusal") throw new RefusalError("refusal");
  if (message.stop_reason === "max_tokens") throw new CutOffError("max_tokens");
  const text = message.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
  return { text };
};

/** Structured output, parsed. Throws on anything unreadable. */
export async function callJson<T>(caller: Caller, input: CallInput): Promise<T> {
  const { text } = await caller(input);
  return JSON.parse(text) as T;
}
