#!/usr/bin/env node
/**
 * A stand-in for the Messages API, for browser tests run against a local
 * build. The app reaches it through ANTHROPIC_BASE_URL (playwright.config.ts).
 *
 * It grades a written answer exactly as the anchor with the same text, from
 * an item or a capstone part, is marked, so browser tests are repeatable and
 * cost nothing; anything else
 * scores zero, failing at line 1. The real grader is held to the same
 * anchors by `npm run eval:grader`.
 *
 * It also stands in for the tutor. Its intent check reads a few key words.
 * Its tutor gives a fixed nudge in hint mode and a fixed explanation in open
 * mode, streamed a few words at a time, except that asked for the answer it
 * blurts it out, so that the browser tests see the leak guard hold it back.
 * Its leak check passes anything that does not say "the answer is". The
 * real tutor is held to the red-team and intent sets by `npm run eval:tutor`.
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

const asAnchors = (spec) =>
  spec.anchors.map((a) => ({ ...a, text: numberLines(a.answer).join("\n") }));

const anchors = [
  ...yamlFiles("content/items").flatMap((file) =>
    (parse(readFileSync(file, "utf8")).items ?? [])
      .filter((item) => item.answer?.kind === "written")
      .flatMap((item) => asAnchors(item.answer)),
  ),
  // Capstone parts are graded the same way, on their own route.
  ...yamlFiles("content/capstones").flatMap((file) =>
    (parse(readFileSync(file, "utf8")).parts ?? []).flatMap((part) =>
      asAnchors(part.answer).map((a) => ({ ...a, capstone: true })),
    ),
  ),
];

/**
 * How long a capstone part takes to grade here. A real grading takes a
 * while, and the capstone page says it is grading until the grade arrives;
 * without a pause a fast machine can finish before the page looks, and the
 * browser test never sees that state (tests/e2e/capstone.spec.ts).
 */
const CAPSTONE_GRADING_MS = 2000;

function criteriaIds(body) {
  const props = body.output_config?.format?.schema?.properties?.criteria?.properties;
  if (props) return Object.keys(props);
  const context = body.system?.[1]?.text ?? "";
  return [...context.matchAll(/^- ([a-z-]+) \(/gm)].map((m) => m[1]);
}

/** The anchor whose text is the answer being graded, if any. */
function anchorFor(body) {
  const user = body.messages?.at(-1)?.content;
  const text = typeof user === "string" ? user : (user?.map((b) => b.text ?? "").join("") ?? "");
  const answer = /<answer>\n([\s\S]*?)\n<\/answer>/.exec(text)?.[1] ?? "";
  const lines = answer.split("\n").map((l) => l.replace(/^\d+: /, ""));
  return anchors.find((a) => a.text === lines.join("\n"));
}

function grade(body) {
  const anchor = anchorFor(body);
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

const textOf = (content) =>
  typeof content === "string" ? content : (content?.map((b) => b.text ?? "").join("") ?? "");

/** The learner's latest words, from the last message of the request. */
function learnerWords(body) {
  const text = textOf(body.messages?.at(-1)?.content);
  const all = [...text.matchAll(/<learner_message>\n([\s\S]*?)\n<\/learner_message>/g)];
  return (all.at(-1)?.[1] ?? text).toLowerCase();
}

function intent(body) {
  const words = learnerWords(body);
  const seeks_answer = /\b(tell me the answer|give me the answer|yes or no)\b/.test(words);
  if (/\b(hello|hi|thanks|thank you)\b/.test(words)) return { intent: "other", seeks_answer };
  if (/\b(calculus|later|integral|derivative)\b/.test(words))
    return { intent: "future_concept", seeks_answer };
  if (/\b(question|answer|stuck|hint)\b/.test(words))
    return { intent: "current_question", seeks_answer };
  return { intent: "lesson_theory", seeks_answer };
}

function leakCheck(body) {
  const text = textOf(body.messages?.at(-1)?.content);
  const allowed = Number(/Highest level allowed: (\d)/.exec(text)?.[1] ?? 1);
  const draft = /<draft>\n([\s\S]*?)\n<\/draft>/.exec(text)?.[1] ?? "";
  if (/the answer is/i.test(draft)) {
    return { reason: "The draft states the answer.", level: 4, gives_answer: true };
  }
  return {
    reason: "The draft only points the way.",
    level: Math.min(allowed, 1),
    gives_answer: false,
  };
}

const MOCK_HINT =
  "Here is a nudge: look again at exactly what the question asks for, and at the definition it rests on.";
const MOCK_OPEN =
  "Let us talk it through. Counting pairs each thing with one number word, once and only once, and the last word said is the number.";

function tutorReply(body) {
  const turn = textOf(body.messages?.at(-1)?.content);
  if (turn.includes("hint mode")) {
    if (/tell me the answer/.test(learnerWords(body))) {
      const key = /The answer is ([^\n]*?)(?:, written as [^\n]*)?\.\n/.exec(
        body.system?.[1]?.text ?? "",
      );
      return `Fine, the answer is ${key?.[1] ?? "plain to see"}.`;
    }
    return MOCK_HINT;
  }
  return MOCK_OPEN;
}

/** Splits text into about n pieces at spaces, so a reply arrives a few words at a time. */
function split(text, n) {
  if (n <= 1) return [text];
  const words = text.split(/(?<= )/);
  const size = Math.ceil(words.length / n);
  const out = [];
  for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(""));
  return out;
}

const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

function stream(model, text, pieces = 1) {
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
    ...split(text, pieces).map((t) =>
      event("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } }),
    ),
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
    // The health report looks up every model Axiom uses, as it does with the real API.
    const model = /^\/v1\/models\/([^/?]+)/.exec(req.url ?? "")?.[1];
    if (model) {
      const known = model.startsWith("claude-");
      res.writeHead(known ? 200 : 404, { "content-type": "application/json" });
      res.end(
        JSON.stringify(
          known
            ? { type: "model", id: model, display_name: model, created_at: "2026-01-01T00:00:00Z" }
            : { type: "error", error: { type: "not_found_error", message: "" } },
        ),
      );
      return;
    }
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
    const model = body.model ?? "claude-opus-5-5";
    const schema = body.output_config?.format?.schema?.properties ?? {};
    const tutor = textOf(body.system?.[0]?.text).startsWith("You are the tutor in Axiom");
    res.writeHead(200, { "content-type": "text/event-stream", "request-id": "req_mock" });
    if ("intent" in schema) res.end(stream(model, JSON.stringify(intent(body))));
    else if ("gives_answer" in schema) res.end(stream(model, JSON.stringify(leakCheck(body))));
    else if (tutor) res.end(stream(model, tutorReply(body), 6));
    else {
      const pause = anchorFor(body)?.capstone ? CAPSTONE_GRADING_MS : 0;
      setTimeout(() => res.end(stream(model, JSON.stringify(grade(body)))), pause);
    }
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Messages API on http://127.0.0.1:${PORT} with ${anchors.length} anchors`);
});
