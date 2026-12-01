CREATE TABLE "problem_report" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"item_instance_id" uuid,
	"template_id" text NOT NULL,
	"source" text NOT NULL,
	"generator_version" text NOT NULL,
	"variant_seed" integer,
	"variant_id" uuid,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "variant" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" text NOT NULL,
	"concept" text NOT NULL,
	"prompt" text NOT NULL,
	"answer" jsonb NOT NULL,
	"hints" jsonb NOT NULL,
	"solution" text NOT NULL,
	"fingerprint" text NOT NULL,
	"status" text NOT NULL,
	"reason" text,
	"model" text NOT NULL,
	"batch_id" text,
	"verify_batch_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"verified_at" timestamp with time zone,
	"served_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "variant_batch" (
	"id" text PRIMARY KEY NOT NULL,
	"phase" text NOT NULL,
	"status" text NOT NULL,
	"requests" integer NOT NULL,
	"template_ids" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"collected_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "variant_seed" integer;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "variant_id" uuid;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "fingerprint" text;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "voided_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "practice_set" ADD COLUMN "purpose" text;--> statement-breakpoint
ALTER TABLE "problem_report" ADD CONSTRAINT "problem_report_learner_id_learner_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problem_report" ADD CONSTRAINT "problem_report_item_instance_id_item_instance_id_fk" FOREIGN KEY ("item_instance_id") REFERENCES "public"."item_instance"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "variant_template_status_idx" ON "variant" USING btree ("template_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "variant_fingerprint_idx" ON "variant" USING btree ("fingerprint");--> statement-breakpoint
ALTER TABLE "item_instance" ADD CONSTRAINT "item_instance_variant_id_variant_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variant"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "item_instance_fingerprint_idx" ON "item_instance" USING btree ("learner_id","fingerprint");