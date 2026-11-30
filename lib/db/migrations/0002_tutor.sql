ALTER TABLE "item_instance" ADD COLUMN "tutor_hint_level" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "tutor_message" ADD COLUMN "kind" text DEFAULT 'message' NOT NULL;--> statement-breakpoint
CREATE INDEX "tutor_message_item_idx" ON "tutor_message" USING btree ("item_instance_id");