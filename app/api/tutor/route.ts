import { after } from "next/server";
import { callClaude } from "@/lib/tutor/claude";
import { hasApiKey, MISSING_KEY, originAllowed, parseScope, refuse, resolvePlace, signedIn } from "@/lib/tutor/http";
import { formatTranscript, parseTranscript } from "@/lib/tutor/render";
import { loadPhotos, takeTranscript } from "@/lib/tutor/store";
import { runTurn, type TurnEvent } from "@/lib/tutor/turn";

// A hint can take two drafts and two checks.
export const maxDuration = 120;

const MESSAGE_LIMIT = 2000;
const WORK_LIMIT = 20_000;

/** Runs one turn of the tutor, as a stream of newline-delimited JSON events. */
export async function POST(request: Request) {
  if (!originAllowed(request)) return refuse(403, "Not allowed.");
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return refuse(415, "Send JSON.");
  if (!(await signedIn(request))) return refuse(401, "Sign in to talk to the tutor.");

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const scope = parseScope(body.scope);
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const work = typeof body.work === "string" && body.work.trim() ? body.work : null;
  const solution = body.solution === true;
  const transcriptId = typeof body.transcriptId === "string" ? body.transcriptId : null;
  const transcriptText = typeof body.transcript === "string" ? body.transcript : null;
  const valid =
    scope &&
    message.length <= MESSAGE_LIMIT &&
    (message.length > 0 || solution || transcriptId) &&
    (work === null || work.length <= WORK_LIMIT) &&
    (transcriptText === null || transcriptText.length <= WORK_LIMIT) &&
    !(solution && scope.kind !== "question");
  if (!valid) return refuse(400, `Keep a message under ${MESSAGE_LIMIT} characters.`);

  if (!hasApiKey()) return refuse(503, MISSING_KEY);
  const resolved = resolvePlace(scope);
  if (!resolved) return refuse(404, "No such question.");

  // A confirmed transcript: the learner's (possibly fixed) lines, with its photos for this turn alone.
  let transcript = null;
  let words = message;
  if (transcriptId) {
    const pending = await takeTranscript(resolved.place, transcriptId);
    if (!pending) return refuse(404, "That reading has expired. Send the photos again.");
    const lines = parseTranscript(transcriptText ?? pending.transcript);
    words ||= pending.message;
    const photos = await loadPhotos(pending.photoIds);
    transcript = {
      text: formatTranscript(lines),
      question: pending.question,
      photoIds: pending.photoIds,
      images: photos.map((p) => p.data),
    };
  }

  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  let open = true;
  const send = (event: TurnEvent) => {
    if (!open || !controller) return;
    try {
      controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
    } catch {
      open = false;
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
    cancel() {
      // The browser went away: the turn still finishes and is saved.
      open = false;
    },
  });

  const done = runTurn(
    { ...resolved, message: words, work, solution, transcript },
    callClaude,
    send,
  ).finally(() => {
    if (open) {
      open = false;
      try {
        controller?.close();
      } catch {
        // Already closed.
      }
    }
  });
  after(() => done);

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
