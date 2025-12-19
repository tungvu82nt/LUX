-- Add payment method and details to orders table
ALTER TABLE "orders" 
ADD COLUMN IF NOT EXISTS "payment_method" varchar(50) DEFAULT 'cod' NOT NULL,
ADD COLUMN IF NOT EXISTS "payment_details" jsonb;

-- Create index for payment method
CREATE INDEX IF NOT EXISTS "idx_orders_payment_method" ON "orders" ("payment_method");

-- Comment on columns
COMMENT ON COLUMN "orders"."payment_method" IS 'Payment method: cod, bank_transfer, stripe';
COMMENT ON COLUMN "orders"."payment_details" IS 'JSONB field storing payment-specific details (bank account, stripe session, etc.)';
