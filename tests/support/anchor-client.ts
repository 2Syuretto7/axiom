/**
 * An Anthropic client for tests that grades a written answer exactly as the
 * anchor with the same text is marked, through the real SDK. Requests may
 * arrive in any order, as capstone parts are graded side by side. Every
 * request is kept for the test to inspect; `failNext` makes the next few
 * requests fail as an API error would.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { WrittenSpec } from "@/lib/assess/answers";
import { numberLines } from "@/lib/assess/rubric";
import type { Content } from "@/lib/content/load";
import { toEvents, type SeenRequest } from "./anthropic-replay";

type Anchor = WrittenSpec["anchors"][number];

function anchorsOf(content: Content): Map<string, Anchor> {
  const out = new Map<string, Anchor>();
  const add = (spec: WrittenSpec) => {
    for (const a of spec.anchors) out.set(numberLines(a.answer).join("\n"), a);
  };
  for (const item of content.items) if (item.answer.kind === "written") add(item.answer);
  for (const c of content.capstones) for (const p of c.parts) add(p.answer);
  return out;
}

export function anchorClient(content: Content) {
  const anchors = anchorsOf(content);
  const seen: SeenRequest[] = [];
  let failures = 0;

  const fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
    seen.push({ url, headers: new Headers(init?.headers), body });
    if (failures > 0) {
      failures--;
      return new Response(
        JSON.stringify({ type: "error", error: { type: "overloaded_error", message: "x" } }),
        { status: 529, headers: { "content-type": "application/json" } },
      );
    }

    const messages = body.messages as Array<{ content: string }>;
    const text = String(messages.at(-1)?.content ?? "");
    const answer = /<answer>\n([\s\S]*?)\n<\/answer>/.exec(text)?.[1] ?? "";
    const lines = answer.split("\n").map((l) => l.replace(/^\d+: /, ""));
    const anchor = anchors.get(lines.join("\n"));
    const format = body.output_config as {
      format?: { schema?: { properties?: { criteria?: { properties?: object } } } };
    };
    const ids = Object.keys(format?.format?.schema?.properties?.criteria?.properties ?? {});
    const graded = {
      criteria: Object.fromEntries(
        ids.map((id) => [
          id,
          {
            reason: anchor ? `As the "${anchor.label}" anchor.` : "Not one of the anchors.",
            score: anchor?.scores[id] ?? 0,
          },
        ]),
      ),
      failure:
        anchor && anchor.failsAt === null
          ? null
          : {
              line: anchor?.failsAt ?? 1,
              kind: anchor?.failure ?? "non-sequitur",
              why: "This line does not follow.",
            },
      summary: anchor ? `Graded as the "${anchor.label}" anchor.` : "Not one of the anchors.",
      confidence: "high",
    };
    const message = {
      id: `msg_${seen.length}`,
      model: String(body.model),
      content: [{ type: "text", text: JSON.stringify(graded) }],
      stop_reason: "end_turn",
      usage: {
        input_tokens: 800,
        output_tokens: 600,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    };
    return new Response(toEvents(message), {
      status: 200,
      headers: { "content-type": "text/event-stream", "request-id": `req_${message.id}` },
    });
  };

  const client = new Anthropic({ apiKey: "test-key-not-real", fetch, maxRetries: 0 });
  return {
    client,
    seen,
    failNext: (n: number) => {
      failures = n;
    },
  };
}
