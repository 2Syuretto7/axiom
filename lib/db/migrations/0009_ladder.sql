-- Mastery over time (Arnav's spec, "Axiom mastery over time"): what was called
-- mastery is now Practice, the second of an idea's five stages. Mastery itself
-- is worked out from the ladder (lib/learn/ladder.ts). mastered_at stays for
-- now, written alongside, so that a rollback still reads it.
ALTER TABLE "concept_state" ADD COLUMN "practised_at" timestamp with time zone;--> statement-breakpoint
UPDATE "concept_state" SET "practised_at" = "mastered_at" WHERE "mastered_at" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "review_due" boolean;
