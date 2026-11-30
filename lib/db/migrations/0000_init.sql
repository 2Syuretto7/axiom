CREATE TABLE "ai_usage" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"learner_id" uuid,
	"purpose" text NOT NULL,
	"model" text NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"cache_read_tokens" integer DEFAULT 0 NOT NULL,
	"cache_write_tokens" integer DEFAULT 0 NOT NULL,
	"batch" boolean DEFAULT false NOT NULL,
	"cost_usd" numeric(12, 6) NOT NULL,
	"request_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attempt" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"item_instance_id" uuid NOT NULL,
	"answer" jsonb NOT NULL,
	"score" real NOT NULL,
	"outcome" text NOT NULL,
	"hint_level" smallint DEFAULT 0 NOT NULL,
	"grader" text NOT NULL,
	"grader_model" text,
	"feedback" jsonb,
	"duration_ms" integer,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attempt_score_range" CHECK ("attempt"."score" between 0 and 1),
	CONSTRAINT "attempt_hint_range" CHECK ("attempt"."hint_level" between 0 and 3)
);
--> statement-breakpoint
CREATE TABLE "auth_attempt" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"ip_hash" text NOT NULL,
	"succeeded" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "capstone_submission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"capstone_id" text NOT NULL,
	"draft" integer NOT NULL,
	"body" text NOT NULL,
	"status" text NOT NULL,
	"score" real,
	"feedback" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	"graded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "concept_state" (
	"learner_id" uuid NOT NULL,
	"concept_id" text NOT NULL,
	"fluency_theta" real DEFAULT 0 NOT NULL,
	"reasoning_theta" real DEFAULT 0 NOT NULL,
	"fluency_attempts" integer DEFAULT 0 NOT NULL,
	"reasoning_attempts" integer DEFAULT 0 NOT NULL,
	"stability" real,
	"difficulty" real,
	"last_reviewed_at" timestamp with time zone,
	"due_at" timestamp with time zone,
	"mastered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "concept_state_learner_id_concept_id_pk" PRIMARY KEY("learner_id","concept_id"),
	CONSTRAINT "concept_state_difficulty_range" CHECK ("concept_state"."difficulty" is null or ("concept_state"."difficulty" between 1 and 10))
);
--> statement-breakpoint
CREATE TABLE "item_instance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"template_id" text NOT NULL,
	"concept_ids" text[] NOT NULL,
	"mode" text NOT NULL,
	"kind" text NOT NULL,
	"source" text NOT NULL,
	"generator_version" text NOT NULL,
	"prompt" jsonb NOT NULL,
	"key" jsonb NOT NULL,
	"context" text NOT NULL,
	"lesson_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"served_at" timestamp with time zone,
	"solved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "learn_decision" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"action" text NOT NULL,
	"lesson_id" text,
	"previous_lesson_id" text,
	"reason" text NOT NULL,
	"scores" jsonb,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learner" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"passphrase_hash" text NOT NULL,
	"passphrase_set_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settings" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"learner_id" uuid NOT NULL,
	"lesson_id" text NOT NULL,
	"content_version" text NOT NULL,
	"status" text NOT NULL,
	"last_section" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "lesson_progress_learner_id_lesson_id_pk" PRIMARY KEY("learner_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"device_label" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tutor_message" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"lesson_id" text,
	"item_instance_id" uuid,
	"role" text NOT NULL,
	"intent" text,
	"hint_level" smallint,
	"content" text NOT NULL,
	"leak_check" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempt" ADD CONSTRAINT "attempt_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempt" ADD CONSTRAINT "attempt_item_instance_id_item_instance_id_fk" FOREIGN KEY ("item_instance_id") REFERENCES "public"."item_instance"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capstone_submission" ADD CONSTRAINT "capstone_submission_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_state" ADD CONSTRAINT "concept_state_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_instance" ADD CONSTRAINT "item_instance_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learn_decision" ADD CONSTRAINT "learn_decision_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_message" ADD CONSTRAINT "tutor_message_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_message" ADD CONSTRAINT "tutor_message_item_instance_id_item_instance_id_fk" FOREIGN KEY ("item_instance_id") REFERENCES "public"."item_instance"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_usage_time_idx" ON "ai_usage" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "attempt_learner_time_idx" ON "attempt" USING btree ("learner_id","submitted_at");--> statement-breakpoint
CREATE INDEX "attempt_item_idx" ON "attempt" USING btree ("item_instance_id");--> statement-breakpoint
CREATE INDEX "auth_attempt_ip_time_idx" ON "auth_attempt" USING btree ("ip_hash","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "capstone_draft_idx" ON "capstone_submission" USING btree ("learner_id","capstone_id","draft");--> statement-breakpoint
CREATE INDEX "concept_state_due_idx" ON "concept_state" USING btree ("learner_id","due_at");--> statement-breakpoint
CREATE INDEX "item_instance_learner_idx" ON "item_instance" USING btree ("learner_id","created_at");--> statement-breakpoint
CREATE INDEX "learn_decision_learner_time_idx" ON "learn_decision" USING btree ("learner_id","decided_at");--> statement-breakpoint
CREATE UNIQUE INDEX "session_token_hash_idx" ON "session" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "session_learner_idx" ON "session" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "tutor_message_learner_time_idx" ON "tutor_message" USING btree ("learner_id","created_at");