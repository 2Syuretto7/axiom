ALTER TABLE "item_instance" ADD COLUMN "role" text DEFAULT 'own' NOT NULL;--> statement-breakpoint
ALTER TABLE "item_instance" ADD COLUMN "replaces" uuid;--> statement-breakpoint
ALTER TABLE "item_instance" ADD CONSTRAINT "item_instance_replaces_item_instance_id_fk" FOREIGN KEY ("replaces") REFERENCES "public"."item_instance"("id") ON DELETE set null ON UPDATE no action;