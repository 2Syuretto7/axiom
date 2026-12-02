-- Arnav asked for all learning progress to be wiped, fully, on 2 December 2026.
-- This runs once on each database. It clears every answer, mastery level,
-- lesson, review, tutor conversation, capstone draft and Learn decision, so
-- Learn starts again from the first lesson. The account, its passphrase hash,
-- signed-in devices, settings, AI spending records, problem reports and the
-- pool of generated questions stay.
DELETE FROM "attempt";
--> statement-breakpoint
DELETE FROM "tutor_message";
--> statement-breakpoint
DELETE FROM "item_instance";
--> statement-breakpoint
DELETE FROM "practice_set";
--> statement-breakpoint
DELETE FROM "concept_state";
--> statement-breakpoint
DELETE FROM "lesson_progress";
--> statement-breakpoint
DELETE FROM "capstone_submission";
--> statement-breakpoint
DELETE FROM "learn_decision";
