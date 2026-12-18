import { freshAttempt } from "@/lib/assess/exam";
import { guard, json, refuse } from "@/lib/assess/http";
import { findQuestion } from "@/lib/assess/load";
import { savePhoto } from "@/lib/assess/store";

const MAX_BYTES = 4 * 1024 * 1024;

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

/** One photo of handwritten working for a written exam question, while the exam is open. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse(400, "Send one photo.");
  }
  const attempt = await freshAttempt(String(form.get("attempt") ?? ""));
  const questionId = String(form.get("question") ?? "");
  const file = form.get("photo");
  if (!attempt || attempt.kind !== "exam") return refuse(404, "No such exam attempt.");
  if (attempt.submittedAt !== null) return refuse(409, "Time is up: this exam is closed.");
  if (!attempt.questionIds.includes(questionId) || findQuestion(questionId)?.question.type !== "written") {
    return refuse(404, "Photos go with written questions only.");
  }
  if (!file || typeof file !== "object" || !("arrayBuffer" in file)) return refuse(400, "Send one photo.");
  if (file.size > MAX_BYTES) return refuse(400, "This photo is too large. Crop it to the working and try again.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const size = jpegSize(bytes);
  if (!size) return refuse(400, "This photo can’t be read here. Save it as a JPEG and try again.");
  const id = await savePhoto(attempt.id, questionId, { data: Buffer.from(bytes).toString("base64"), ...size, bytes: bytes.length });
  return json(200, { ok: true, id });
}
