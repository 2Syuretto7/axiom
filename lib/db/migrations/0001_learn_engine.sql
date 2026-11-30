CREATE TABLE "practice_set" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"context" text NOT NULL,
	"lesson_id" text,
	"concept_ids" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "concept_state" ADD COLUMN "recent_hints" smallint[] DEFAULT '{}'::smallint[] NOT NULL;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "practice_set_id" uuid;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "position" smallint;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "hints_shown" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "revealed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "practice_set" ADD CONSTRAINT "practice_set_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_set_learner_idx" ON "practice_set" USING btree ("learner_id","created_at");--> statement-breakpoint
ALTER TABLE "item_instance" ADD CONSTRAINT "item_instance_practice_set_id_practice_set_id_fk" FOREIGN KEY ("practice_set_id") REFERENCES "public"."practice_set"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "item_instance_set_idx" ON "item_instance" USING btree ("practice_set_id","position");