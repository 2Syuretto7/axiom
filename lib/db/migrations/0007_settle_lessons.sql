-- A lesson is now complete only once every one of its own questions is right,
-- and the recall questions that open it only need answers (Arnav's spec,
-- "Axiom mastery over time", approved on 4 December 2026). This runs once on
-- each database.
--
-- First, the questions already served get their roles: a question on an idea
-- outside its set's own is one of the recall questions that opened the set.
UPDATE "item_instance" AS i
SET "role" = 'recall'
FROM "practice_set" AS s
WHERE i."practice_set_id" = s."id"
  AND NOT (i."concept_ids"[1] = ANY (s."concept_ids"));
--> statement-breakpoint
-- Then each lesson completed under the old rule with a worked solution shown on
-- one of its own questions, never answered right, is Incomplete again, once.
-- Its set opens again when the learner comes back, with the answers kept and a
-- fresh question in that one's place (lib/learn/store.ts, reopenLessonSet).
UPDATE "lesson_progress" AS lp
SET "status" = 'started', "completed_at" = NULL
WHERE lp."status" = 'completed'
  AND EXISTS (
    SELECT 1
    FROM "item_instance" AS i
    WHERE i."practice_set_id" = (
        SELECT s."id"
        FROM "practice_set" AS s
        WHERE s."learner_id" = lp."learner_id"
          AND s."lesson_id" = lp."lesson_id"
          AND s."context" = 'lesson'
        ORDER BY s."created_at" DESC
        LIMIT 1
      )
      AND i."role" = 'own'
      AND i."revealed_at" IS NOT NULL
      AND i."solved_at" IS NULL
      AND i."voided_at" IS NULL
  );
