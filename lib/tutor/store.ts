import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { sql } from "@/lib/auth/db";
import type { KeyKind } from "./codeCheck";

// The tutor's tables. Axiom has one account, so no row carries a user id. Photos are kept
// privately in Postgres itself (base64), served only to the signed-in learner, and deleted
// with their conversation.

let ready: Promise<unknown> | null = null;

export function ensureTables() {
  ready ??= (async () => {
    const db = sql();
    await db`CREATE TABLE IF NOT EXISTS tutor_conversations (
      id uuid PRIMARY KEY,
      lesson_id text NOT NULL,
      question_id text,
      question text,
      key_answer text,
      key_also_accepted jsonb,
      key_kind text,
      key_solution text,
      key_source text,
      key_confident boolean,
      tutor_hint_level smallint NOT NULL DEFAULT 0,
      solved_at timestamptz,
      solution_shown_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE UNIQUE INDEX IF NOT EXISTS tutor_conversations_place
      ON tutor_conversations (lesson_id, coalesce(question_id, ''))`;
    await db`CREATE TABLE IF NOT EXISTS tutor_messages (
      id uuid PRIMARY KEY,
      lesson_id text NOT NULL,
      question_id text,
      role text NOT NULL,
      kind text NOT NULL DEFAULT 'message',
      intent text,
      hint_level smallint,
      leak_check text,
      content text NOT NULL,
      transcript text,
      photo_ids jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE INDEX IF NOT EXISTS tutor_messages_place ON tutor_messages (lesson_id, question_id, created_at)`;
    await db`CREATE INDEX IF NOT EXISTS tutor_messages_time ON tutor_messages (created_at)`;
    await db`CREATE TABLE IF NOT EXISTS tutor_photos (
      id uuid PRIMARY KEY,
      lesson_id text NOT NULL,
      question_id text,
      message_id uuid,
      data text NOT NULL,
      width integer NOT NULL,
      height integer NOT NULL,
      bytes integer NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE TABLE IF NOT EXISTS tutor_transcripts (
      id text PRIMARY KEY,
      lesson_id text NOT NULL,
      question_id text,
      photo_ids jsonb NOT NULL,
      transcript text NOT NULL,
      question text NOT NULL DEFAULT '',
      message text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE TABLE IF NOT EXISTS ai_usage (
      id bigserial PRIMARY KEY,
      job text NOT NULL,
      model text NOT NULL,
      input_tokens integer NOT NULL,
      output_tokens integer NOT NULL,
      cache_read_tokens integer NOT NULL,
      cache_write_tokens integer NOT NULL,
      cost_usd numeric(12, 6) NOT NULL,
      request_id text,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

export type Place = { lessonId: string; questionId: string | null };

export type Conversation = {
  id: string;
  question: string | null;
  key: { answer: string; alsoAccepted: string[]; kind: KeyKind; solution: string; source: "host" | "tutor"; confident: boolean } | null;
  hintLevel: number;
  solved: boolean;
  solutionShown: boolean;
};

type ConversationRow = {
  id: string;
  question: string | null;
  key_answer: string | null;
  key_also_accepted: string[] | null;
  key_kind: KeyKind | null;
  key_solution: string | null;
  key_source: "host" | "tutor" | null;
  key_confident: boolean | null;
  tutor_hint_level: number;
  solved_at: string | null;
  solution_shown_at: string | null;
};

function toConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    question: row.question,
    key:
      row.key_solution !== null && row.key_kind
        ? {
            answer: row.key_answer ?? "",
            alsoAccepted: row.key_also_accepted ?? [],
            kind: row.key_kind,
            solution: row.key_solution,
            source: row.key_source ?? "tutor",
            confident: Boolean(row.key_confident),
          }
        : null,
    hintLevel: row.tutor_hint_level,
    solved: row.solved_at !== null,
    solutionShown: row.solution_shown_at !== null,
  };
}

const q = (place: Place) => place.questionId ?? "";

export async function findConversation(place: Place): Promise<Conversation | null> {
  await ensureTables();
  const rows = (await sql()`SELECT * FROM tutor_conversations
    WHERE lesson_id = ${place.lessonId} AND coalesce(question_id, '') = ${q(place)}`) as ConversationRow[];
  return rows[0] ? toConversation(rows[0]) : null;
}

export async function openConversation(place: Place, question: string | null): Promise<Conversation> {
  await ensureTables();
  await sql()`INSERT INTO tutor_conversations (id, lesson_id, question_id, question)
    VALUES (${randomUUID()}, ${place.lessonId}, ${place.questionId}, ${question})
    ON CONFLICT (lesson_id, coalesce(question_id, '')) DO NOTHING`;
  const found = await findConversation(place);
  if (!found) throw new Error("conversation missing");
  return found;
}

export async function setQuestion(id: string, question: string) {
  await sql()`UPDATE tutor_conversations SET question = ${question} WHERE id = ${id} AND question IS NULL`;
}

export async function setKey(id: string, key: NonNullable<Conversation["key"]>) {
  await sql()`UPDATE tutor_conversations SET
    key_answer = ${key.answer}, key_also_accepted = ${JSON.stringify(key.alsoAccepted)}::jsonb,
    key_kind = ${key.kind}, key_solution = ${key.solution}, key_source = ${key.source},
    key_confident = ${key.confident}
    WHERE id = ${id}`;
}

export async function markSolved(id: string) {
  await sql()`UPDATE tutor_conversations SET solved_at = coalesce(solved_at, now()) WHERE id = ${id}`;
}

export async function markSolutionShown(id: string) {
  await sql()`UPDATE tutor_conversations SET solution_shown_at = coalesce(solution_shown_at, now()) WHERE id = ${id}`;
}

export type StoredMessage = {
  id: string;
  role: "learner" | "tutor";
  kind: "message" | "transcript" | "retake" | "solution_request";
  content: string;
  transcript: string | null;
  photoIds: string[];
  hintLevel: number | null;
  createdAt: string;
};

type MessageRow = {
  id: string;
  role: StoredMessage["role"];
  kind: StoredMessage["kind"];
  content: string;
  transcript: string | null;
  photo_ids: string[] | null;
  hint_level: number | null;
  created_at: string;
};

/** The last `limit` messages of a place, oldest first. */
export async function loadMessages(place: Place, limit = 40): Promise<StoredMessage[]> {
  await ensureTables();
  const rows = (await sql()`SELECT id, role, kind, content, transcript, photo_ids, hint_level, created_at
    FROM tutor_messages
    WHERE lesson_id = ${place.lessonId} AND coalesce(question_id, '') = ${q(place)}
    ORDER BY created_at DESC, role DESC
    LIMIT ${limit}`) as MessageRow[];
  return rows.reverse().map((r) => ({
    id: r.id,
    role: r.role,
    kind: r.kind,
    content: r.content,
    transcript: r.transcript,
    photoIds: r.photo_ids ?? [],
    hintLevel: r.hint_level,
    createdAt: r.created_at,
  }));
}

export type TurnRecord = {
  place: Place;
  conversationId: string;
  learner: { kind: StoredMessage["kind"]; content: string; transcript: string | null; photoIds: string[] };
  tutor: { kind: StoredMessage["kind"]; content: string; intent: string | null; hintLevel: number | null; leakCheck: string | null };
  /** Raise the question's tutor hint level (only while unsolved and unshown). */
  raiseHintTo: number | null;
};

/** Saves both messages in one transaction, the reply 1 ms after the message. */
export async function saveTurn(turn: TurnRecord): Promise<{ learnerId: string; tutorId: string }> {
  const db = sql();
  const learnerId = randomUUID();
  const tutorId = randomUUID();
  const { lessonId, questionId } = turn.place;
  const statements = [
    db`INSERT INTO tutor_messages (id, lesson_id, question_id, role, kind, content, transcript, photo_ids, intent, created_at)
      VALUES (${learnerId}, ${lessonId}, ${questionId}, 'learner', ${turn.learner.kind}, ${turn.learner.content},
        ${turn.learner.transcript}, ${JSON.stringify(turn.learner.photoIds)}::jsonb, ${turn.tutor.intent}, clock_timestamp())`,
    db`INSERT INTO tutor_messages (id, lesson_id, question_id, role, kind, content, intent, hint_level, leak_check, created_at)
      VALUES (${tutorId}, ${lessonId}, ${questionId}, 'tutor', ${turn.tutor.kind}, ${turn.tutor.content}, ${turn.tutor.intent},
        ${turn.tutor.hintLevel}, ${turn.tutor.leakCheck}, clock_timestamp() + interval '1 millisecond')`,
  ];
  if (turn.learner.photoIds.length) {
    statements.push(db`UPDATE tutor_photos SET message_id = ${learnerId}
      WHERE id = ANY(${turn.learner.photoIds}::uuid[]) AND message_id IS NULL`);
  }
  if (turn.raiseHintTo && turn.raiseHintTo > 0) {
    statements.push(db`UPDATE tutor_conversations
      SET tutor_hint_level = greatest(tutor_hint_level, ${Math.min(3, turn.raiseHintTo)})
      WHERE id = ${turn.conversationId} AND solved_at IS NULL AND solution_shown_at IS NULL`);
  }
  await db.transaction(statements);
  return { learnerId, tutorId };
}

/** A retake request: the learner's photos and the tutor's ask, with no model reply. */
export async function saveRetake(place: Place, conversationId: string, message: string, photoIds: string[], ask: string) {
  return saveTurn({
    place,
    conversationId,
    learner: { kind: "message", content: message, transcript: null, photoIds },
    tutor: { kind: "retake", content: ask, intent: null, hintLevel: null, leakCheck: null },
    raiseHintTo: null,
  });
}

export async function savePhoto(place: Place, photo: { data: string; width: number; height: number; bytes: number }) {
  await ensureTables();
  const id = randomUUID();
  await sql()`INSERT INTO tutor_photos (id, lesson_id, question_id, data, width, height, bytes)
    VALUES (${id}, ${place.lessonId}, ${place.questionId}, ${photo.data}, ${photo.width}, ${photo.height}, ${photo.bytes})`;
  return id;
}

export async function loadPhotos(ids: string[]): Promise<{ id: string; data: string }[]> {
  if (!ids.length) return [];
  await ensureTables();
  const rows = (await sql()`SELECT id, data FROM tutor_photos WHERE id = ANY(${ids}::uuid[])`) as { id: string; data: string }[];
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id)).filter((r): r is { id: string; data: string } => !!r);
}

export async function saveTranscript(
  place: Place,
  t: { photoIds: string[]; transcript: string; question: string; message: string },
): Promise<string> {
  const id = `tr_${randomBytes(12).toString("hex")}`;
  await sql()`DELETE FROM tutor_transcripts WHERE created_at < now() - interval '1 hour'`;
  await sql()`INSERT INTO tutor_transcripts (id, lesson_id, question_id, photo_ids, transcript, question, message)
    VALUES (${id}, ${place.lessonId}, ${place.questionId}, ${JSON.stringify(t.photoIds)}::jsonb, ${t.transcript}, ${t.question}, ${t.message})`;
  return id;
}

/** A pending transcript of this place, if it is under an hour old. It is used once. */
export async function takeTranscript(place: Place, id: string) {
  await ensureTables();
  const rows = (await sql()`DELETE FROM tutor_transcripts
    WHERE id = ${id} AND lesson_id = ${place.lessonId} AND coalesce(question_id, '') = ${q(place)}
      AND created_at > now() - interval '1 hour'
    RETURNING photo_ids, transcript, question, message`) as { photo_ids: string[]; transcript: string; question: string; message: string }[];
  const row = rows[0];
  return row ? { photoIds: row.photo_ids, transcript: row.transcript, question: row.question, message: row.message } : null;
}

export async function recordUsage(u: {
  job: string;
  model: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  cost: number;
  requestId: string | null;
}) {
  await ensureTables();
  await sql()`INSERT INTO ai_usage (job, model, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, request_id)
    VALUES (${u.job}, ${u.model}, ${u.input}, ${u.output}, ${u.cacheRead}, ${u.cacheWrite}, ${u.cost.toFixed(6)}, ${u.requestId})`;
}
