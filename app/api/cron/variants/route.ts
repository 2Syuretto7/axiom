import { timingSafeEqual } from "node:crypto";
import { desc } from "drizzle-orm";
import { connection } from "next/server";
import { aiClient, hasAi } from "@/lib/ai/client";
import { findLesson } from "@/lib/content/lessons";
import { db, hasDatabase } from "@/lib/db/client";
import { lessonProgress } from "@/lib/db/schema";
import { learning } from "@/lib/learn/app";
import { runNightly } from "@/lib/variants/nightly";

/** Collecting a night's batches and sending the next ones fits well inside this. */
export const maxDuration = 300;

/** Vercel Cron sends the project's CRON_SECRET as a bearer token; nobody else knows it. */
function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/**
 * The nightly variant run (see lib/variants/nightly.ts). Once a day on the
 * Hobby plan. With ?dry=1 it reports what it would collect and ask for,
 * and sends and writes nothing.
 */
export async function GET(request: Request) {
  await connection();
  if (!authorised(request)) return new Response("Not allowed.", { status: 401 });
  if (!hasDatabase()) return Response.json({ skipped: "There is no database yet." });
  if (!hasAi()) return Response.json({ skipped: "There is no AI key yet." });

  const dryRun = new URL(request.url).searchParams.get("dry") === "1";
  const [latest] = await db()
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .orderBy(desc(lessonProgress.startedAt))
    .limit(1);
  const report = await runNightly(
    {
      client: aiClient(),
      db: db(),
      items: [...learning().itemsByConcept.values()].flat(),
      currentTopic: latest ? (findLesson(latest.lessonId)?.title ?? null) : null,
    },
    { dryRun },
  );
  return Response.json(report);
}
