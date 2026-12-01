ALTER TABLE "tutor_message" ADD COLUMN "capstone_part" text;--> statement-breakpoint
CREATE INDEX "tutor_message_capstone_idx" ON "tutor_message" USING btree ("learner_id","capstone_part");