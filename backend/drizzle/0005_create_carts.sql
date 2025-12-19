-- Create carts table
CREATE TABLE IF NOT EXISTS "carts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"items" jsonb DEFAULT '[]' NOT NULL,
	"total_amount" decimal(10,2) DEFAULT 0.00 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS "idx_carts_user_id" ON "carts" ("user_id");

-- Add foreign key constraint to users table
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'carts_user_id_fkey'
    ) THEN
        ALTER TABLE "carts" ADD CONSTRAINT "carts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
END $$;

-- Add index for JSON items (optional, for queries on items)
CREATE INDEX IF NOT EXISTS "idx_carts_items_gin" ON "carts" USING GIN ("items");