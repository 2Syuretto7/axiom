import { callClaude, callJson, RefusalError } from "@/lib/tutor/claude";
import { hasApiKey, json, MISSING_KEY, originAllowed, parseScope, refuse, resolvePlace, signedIn } from "@/lib/tutor/http";
import { READ_PHOTOS_INSTRUCTIONS, SCHEMAS, WORDS } from "@/lib/tutor/prompts";
import { formatTranscript } from "@/lib/tutor/render";
import { openConversation, saveRetake, savePhoto, saveTranscript, setQuestion } from "@/lib/tutor/store";

export const maxDuration = 120;

const MAX_PHOTOS = 6;
const MAX_BYTES = 4 * 1024 * 1024;

type Quality = "ok" | "blurry" | "dark" | "cut_off" | "not_working";
type Reading = {
  photos: { index: number; quality: Quality; problem: string }[];
  question: string;
  lines: { n: number; text: string }[];
};

/** A JPEG's width and height, from its start-of-frame marker. */
function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: (bytes[i + 5] << 8) | bytes[i + 6], width: (bytes[i + 7] << 8) | bytes[i + 8] };
    }
    i += 2 + length;
  }
  return null;
}

/** Reads photos of handwritten working: a judgement of each photo, and a transcript. */
export async function POST(request: Request) {
  if (!originAllowed(request)) return refuse(403, "Not allowed.");
  if (!(request.headers.get("content-type") ?? "").startsWith("multipart/form-data")) return refuse(415, "Send a form.");
  if (!(await signedIn(request))) return refuse(401, "Sign in to talk to the tutor.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse(400, "Send one to six photos.");
  }
  let scope = null;
  try {
    scope = parseScope(JSON.parse(String(form.get("place") ?? "")));
  } catch {
    scope = null;
  }
  const message = String(form.get("message") ?? "").trim();
  const files = form.getAll("photos").filter((f): f is File => typeof f === "object" && f !== null && "arrayBuffer" in f);
  if (!scope || message.length > 2000 || files.length < 1 || files.length > MAX_PHOTOS) {
    return refuse(400, "Send one to six photos.");
  }
  if (files.some((f) => f.size > MAX_BYTES)) return refuse(400, "This photo is too large. Crop it to the working and try again.");

  if (!hasApiKey()) return refuse(503, MISSING_KEY);
  const resolved = resolvePlace(scope);
  if (!resolved) return refuse(404, "No such question.");
  const { place, lessonQuestion } = resolved;

  const photos: { id: string; data: string }[] = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const size = jpegSize(bytes);
    if (!size) return refuse(400, "This photo can’t be read here. Save it as a JPEG and try again.");
    const data = Buffer.from(bytes).toString("base64");
    photos.push({ id: await savePhoto(place, { data, ...size, bytes: bytes.length }), data });
  }

  let reading: Reading;
  try {
    reading = await callJson<Reading>(callClaude, {
      job: "read_photos",
      system: [READ_PHOTOS_INSTRUCTIONS],
      messages: [
        {
          role: "user",
          content: [
            ...photos.map((p) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: "image/jpeg" as const, data: p.data },
            })),
            { type: "text" as const, text: `Read these ${photos.length === 1 ? "photo" : `${photos.length} photos`}, in order.` },
          ],
        },
      ],
      schema: SCHEMAS.read,
    });
  } catch (error) {
    return refuse(502, error instanceof RefusalError ? WORDS.errors.refusal : WORDS.errors.outage);
  }

  const judged = photos.map((_, i) => {
    const found = reading.photos?.find((p) => p.index === i + 1);
    return { index: i + 1, quality: found?.quality ?? ("blurry" as Quality), problem: found?.problem ?? "" };
  });
  const conversation = await openConversation(place, lessonQuestion?.prompt ?? null);

  const bad = judged.filter((p) => p.quality !== "ok");
  if (bad.length) {
    const ask = bad.map((p) => WORDS.retake[p.quality as Exclude<Quality, "ok">](p.index)).join("\n\n");
    await saveRetake(place, conversation.id, message, photos.map((p) => p.id), ask);
    return json(200, { photos: judged, transcriptId: null, transcript: null, question: "", retake: ask });
  }

  const transcript = formatTranscript((reading.lines ?? []).map((l, i) => ({ n: l.n || i + 1, text: l.text ?? "" })));
  const question = (reading.question ?? "").trim();
  if (place.questionId && question && !conversation.question) await setQuestion(conversation.id, question);
  const transcriptId = await saveTranscript(place, { photoIds: photos.map((p) => p.id), transcript, question, message });
  return json(200, { photos: judged, transcriptId, transcript, question, photoIds: photos.map((p) => p.id) });
}
