/**
 * Every AI call goes through here: the caps are checked first, the job's
 * route picks the model and effort, the fixed instructions are cached, a
 * policy decline falls back on the server, and the tokens and cost are
 * recorded whatever the outcome.
 *
 * Free of Next.js: the client and database are passed in, so tests replay
 * recorded API responses through the real SDK.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type {
  BetaMessage,
  BetaMessageParam,
  BetaTextBlockParam,
} from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { z } from "zod";
import type { AppDb } from "@/lib/db/types";
import { mayCall, type SpendState } from "./budget";
import { ROUTES, type Effort, type Purpose } from "./models";
import { costOfUsage } from "./pricing";
import { currentSpend, recordUsage } from "./usage";

export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

/** The month's spending has reached a cap that stops this job. */
export class SpendLimitReached extends Error {
  constructor(readonly state: SpendState) {
    super(
      state === "stopped" ? "AI spending reached the hard stop" : "Background AI work is paused",
    );
  }
}
/** The model declined, and so did its fallback. */
export class AiRefusal extends Error {
  constructor(readonly category: string | null) {
    super("The model declined this request");
  }
}
/** The answer ran out of room before it finished. */
export class AiTruncated extends Error {}
/** The API could not be reached or answered with an error. */
export class AiUnavailable extends Error {}

export type CallRequest<T> = {
  purpose: Purpose;
  learnerId?: string | null;
  /** Overrides the route: a second-opinion grading is background work, say. */
  background?: boolean;
  /** Overrides the route's effort, such as a fresh grading on appeal. */
  effort?: Effort;
  /** Fixed instructions for the job. Cached, so they must not change between calls. */
  instructions: string;
  /** Material that repeats across a few calls, such as a lesson's text. Cached too. */
  context?: string;
  messages: BetaMessageParam[];
  /** A Zod schema the answer must match, as structured output. */
  format?: z.ZodType<T>;
  maxTokens?: number;
  /** Called with each piece of text as it streams in. */
  onText?: (delta: string) => void;
};

export type CallResult<T> = {
  text: string;
  parsed: T | null;
  message: BetaMessage;
  costUsd: number;
};

export async function callClaude<T = never>(
  deps: { client: Anthropic; db: AppDb; now?: () => Date },
  req: CallRequest<T>,
): Promise<CallResult<T>> {
  const now = deps.now ?? (() => new Date());
  const { state } = await currentSpend(deps.db, now());
  if (!mayCall(req.purpose, state, req.background)) throw new SpendLimitReached(state);

  const route = ROUTES[req.purpose];
  const system: BetaTextBlockParam[] = [
    { type: "text", text: req.instructions, cache_control: { type: "ephemeral" } },
  ];
  if (req.context) {
    system.push({ type: "text", text: req.context, cache_control: { type: "ephemeral" } });
  }

  let message: BetaMessage;
  try {
    const stream = deps.client.beta.messages.stream({
      model: route.model,
      max_tokens: req.maxTokens ?? route.maxTokens,
      system,
      messages: req.messages,
      output_config: {
        effort: req.effort ?? route.effort,
        ...(req.format ? { format: betaZodOutputFormat(req.format) } : {}),
      },
      ...(route.fallback ? { betas: [FALLBACK_BETA], fallbacks: "default" as const } : {}),
    });
    if (req.onText) stream.on("text", req.onText);
    message = await stream.finalMessage();
  } catch (e) {
    throw new AiUnavailable("The AI request failed", { cause: e });
  }

  const { usd, tokens } = costOfUsage(message.model ?? route.model, message.usage);
  await recordUsage(
    deps.db,
    {
      learnerId: req.learnerId ?? null,
      purpose: req.purpose,
      model: message.model ?? route.model,
      tokens,
      costUsd: usd,
      batch: false,
      requestId: message.id ?? null,
    },
    now(),
  );

  if (message.stop_reason === "refusal") {
    throw new AiRefusal(message.stop_details?.category ?? null);
  }
  if (message.stop_reason === "max_tokens") throw new AiTruncated("The answer was cut off");

  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  const parsed = req.format
    ? ((message as BetaMessage & { parsed_output?: T | null }).parsed_output ?? null)
    : null;
  return { text, parsed, message, costUsd: usd };
}
