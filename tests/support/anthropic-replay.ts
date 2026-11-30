/**
 * Replays recorded Messages API responses through the real Anthropic SDK.
 *
 * A fixture holds the final message the API returned. The replay turns it
 * back into the server-sent events of a streamed response, so the SDK's own
 * stream parser, accumulator and structured-output parsing all run. Every
 * request the SDK makes is kept for the test to inspect.
 */
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";

type Block = Record<string, unknown> & { type: string };
export type RecordedMessage = {
  id: string;
  model: string;
  content: Block[];
  stop_reason: string;
  stop_details?: unknown;
  usage: Record<string, unknown>;
};
export type Fixture = { recorded: string; source: string; message: RecordedMessage };

export function loadFixture(name: string): Fixture {
  return JSON.parse(readFileSync(`tests/fixtures/anthropic/${name}.json`, "utf8")) as Fixture;
}

const event = (type: string, data: Record<string, unknown>) =>
  `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

export function toEvents(m: RecordedMessage): string {
  const { output_tokens, iterations, ...startUsage } = m.usage;
  let out = event("message_start", {
    message: {
      id: m.id,
      type: "message",
      role: "assistant",
      model: m.model,
      content: [],
      stop_reason: null,
      stop_sequence: null,
      stop_details: null,
      usage: { ...startUsage, output_tokens: 1 },
    },
  });
  m.content.forEach((block, index) => {
    if (block.type === "text") {
      out += event("content_block_start", { index, content_block: { type: "text", text: "" } });
      const text = String(block.text);
      // Split the text across a few deltas, as the API does.
      for (let i = 0; i < text.length; i += 40) {
        out += event("content_block_delta", {
          index,
          delta: { type: "text_delta", text: text.slice(i, i + 40) },
        });
      }
    } else if (block.type === "thinking") {
      out += event("content_block_start", {
        index,
        content_block: { type: "thinking", thinking: "", signature: "" },
      });
      out += event("content_block_delta", {
        index,
        delta: { type: "signature_delta", signature: String(block.signature) },
      });
    } else {
      out += event("content_block_start", { index, content_block: block });
    }
    out += event("content_block_stop", { index });
  });
  out += event("message_delta", {
    delta: {
      stop_reason: m.stop_reason,
      stop_sequence: null,
      stop_details: m.stop_details ?? null,
    },
    usage: { ...startUsage, output_tokens, ...(iterations ? { iterations } : {}) },
  });
  out += event("message_stop", {});
  return out;
}

export type SeenRequest = { url: string; headers: Headers; body: Record<string, unknown> };

/** A client whose requests are answered, in order, by the given fixtures. */
export function replayClient(fixtures: Array<Fixture | { status: number; error: string }>) {
  const seen: SeenRequest[] = [];
  const queue = [...fixtures];
  const fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    seen.push({
      url,
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body ?? "{}")),
    });
    const next = queue.shift();
    if (!next) throw new Error(`No recorded response left for ${url}`);
    if ("error" in next) {
      return new Response(
        JSON.stringify({ type: "error", error: { type: next.error, message: "x" } }),
        {
          status: next.status,
          headers: { "content-type": "application/json" },
        },
      );
    }
    return new Response(toEvents(next.message), {
      status: 200,
      headers: { "content-type": "text/event-stream", "request-id": `req_${next.message.id}` },
    });
  };
  const client = new Anthropic({ apiKey: "test-key-not-real", fetch, maxRetries: 0 });
  return { client, seen, remaining: () => queue.length };
}
