CREATE TABLE "auth_throttle" (
	"network_hash" text PRIMARY KEY NOT NULL,
	"failures" integer NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"last_failure_at" timestamp with time zone NOT NULL,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "learner" ADD COLUMN "passphrase_form" text DEFAULT 'words' NOT NULL;