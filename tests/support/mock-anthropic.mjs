#!/usr/bin/env node
/**
 * A stand-in for the Messages API, for browser tests run against a local
 * build. The app reaches it through ANTHROPIC_BASE_URL (playwright.config.ts).
 *
 * It grades a written answer exactly as the item's anchor with the same text
 * is marked, so browser tests are repeatable and cost nothing; anything else
 * scores zero, failing at line 1. The real grader is held to the same
 * anchors by `npm run eval:grader`.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { parse } from "yaml";

const PORT = Number(process.env.MOCK_ANTHROPIC_PORT ?? 4010);

const numberLines = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() !== "");

function yamlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return yamlFiles(full);
    return name.endsWith(".yaml") ? [full] : [];
  });
}

const anchors = yamlFiles("content/items").flatMap((file) =>
  (parse(readFileSync(file, "utf8")).items ?? [])
    .filter((item) => item.answer?.kind === "written")
    .flatMap((item) =>
      item.answer.anchors.map((a) => ({ ...a, text: numberLines(a.answer).join("\n") })),
    ),
);

function criteriaIds(body) {
  const props = body.output_config?.format?.schema?.properties?.criteria?.properties;
  if (props) return Object.keys(props);
  const context = body.system?.[1]?.text ?? "";
  return [...context.matchAll(/^- ([a-z-]+) \(/gm)].map((m) => m[1]);
}

function grade(body) {
  const user = body.messages?.at(-1)?.content;
  const text = typeof user === "string" ? user : (user?.map((b) => b.text ?? "").join("") ?? "");
  const answer = /<answer>\n([\s\S]*?)\n<\/answer>/.exec(text)?.[1] ?? "";
  const lines = answer.split("\n").map((l) => l.replace(/^\d+: /, ""));
  const anchor = anchors.find((a) => a.text === lines.join("\n"));
  const failure = anchor
    ? anchor.failsAt === null || anchor.failsAt === undefined
      ? null
      : {
          line: anchor.failsAt,
          kind: anchor.failure ?? "unjustified-step",
          why: "This line does not follow from what comes before it.",
        }
    : { line: 1, kind: "non-sequitur", why: "This line does not follow from the question." };
  return {
    criteria: Object.fromEntries(
      criteriaIds(body).map((id) => [
        id,
        {
          reason: anchor ? `Marked as the "${anchor.label}" example.` : "Not met.",
          score: anchor?.scores?.[id] ?? 0,
        },
      ]),
    ),
    failure,
    summary: failure ? "One step does not hold yet." : "Every step follows from the one before.",
    confidence: "high",
  };
}

const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

function stream(model, text) {
  const usage = { input_tokens: 1200, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  return [
    event("message_start", {
      message: {
        id: `msg_mock_${Date.now()}`,
        type: "message",
        role: "assistant",
        model,
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { ...usage, output_tokens: 1 },
      },
    }),
    event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
    event("content_block_delta", { index: 0, delta: { type: "text_delta", text } }),
    event("content_block_stop", { index: 0 }),
    event("message_delta", {
      delta: { stop_reason: "end_turn", stop_sequence: null },
      usage: { ...usage, output_tokens: 400 },
    }),
    event("message_stop", {}),
  ].join("");
}

createServer((req, res) => {
  if (req.method === "GET") {
    res.writeHead(200, { "content-type": "text/plain" }).end("ok");
    return;
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    if (!req.url?.startsWith("/v1/messages")) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ type: "error", error: { type: "not_found_error", message: "" } }));
      return;
    }
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    res.writeHead(200, { "content-type": "text/event-stream", "request-id": "req_mock" });
    res.end(stream(body.model ?? "claude-opus-5-5", JSON.stringify(grade(body))));
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Messages API on http://127.0.0.1:${PORT} with ${anchors.length} anchors`);
});
