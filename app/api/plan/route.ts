import { body, guard, json, refuse } from "@/lib/assess/http";
import { loadCatalogue } from "@/lib/plan/catalogue";
import { dayKey, dayNumber, planDay } from "@/lib/plan/schedule";
import { addMark, finishedAt, loadRecords, setFinished } from "@/lib/plan/store";

/** Today's session, and, with ?lesson=, when that lesson was finished. */
export async function GET(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const lesson = new URL(request.url).searchParams.get("lesson");
  const now = new Date();
  const [records, finished] = await Promise.all([loadRecords(now), lesson ? finishedAt(lesson) : null]);
  return json(200, { ok: true, today: planDay(loadCatalogue(), records, now), finishedAt: finished });
}

/** Marks a lesson finished (or not), or a day's stretch problems done. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const id = typeof b?.lesson === "string" ? b.lesson : "";
  const lesson = loadCatalogue().lessons.get(id);
  if (!lesson) return refuse(404, "No such lesson.");
  if (b?.action === "finish") {
    await setFinished(lesson.id, lesson.course, b.finished !== false);
  } else if (b?.action === "problems") {
    await addMark(dayKey(dayNumber(new Date())), "problems", lesson.id);
  } else {
    return refuse(400, "Say what to record.");
  }
  const now = new Date();
  const records = await loadRecords(now);
  return json(200, { ok: true, today: planDay(loadCatalogue(), records, now), finishedAt: await finishedAt(lesson.id) });
}
