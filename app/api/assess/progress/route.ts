import { EXAM, loadQuiz } from "@/lib/assess/load";
import { guard, json, refuse } from "@/lib/assess/http";
import { courseProgress, reviewQueue } from "@/lib/assess/store";
import { units } from "@/lib/units";

/** A course's quiz and exam records, and how many reviews are due. */
export async function GET(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const course = new URL(request.url).searchParams.get("course") ?? "";
  if (!units[course]) return refuse(404, "No such course.");
  const [rows, queue] = await Promise.all([courseProgress(course), reviewQueue()]);
  const now = Date.now();
  const byId = new Map(rows.map((r) => [r.assessment, r]));
  return json(200, {
    ok: true,
    units: Object.fromEntries(
      units[course]
        .filter((u) => loadQuiz(course, u.id))
        .map((u) => [u.id, byId.get(u.id) ?? { assessment: u.id, attempts: 0, best: null, outOf: null, passed: false, passedAt: null }]),
    ),
    exam: byId.get(EXAM) ?? null,
    reviewDue: queue.filter((q) => new Date(q.dueAt).getTime() <= now).length,
  });
}
