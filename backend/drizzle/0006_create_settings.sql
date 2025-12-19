-- Create settings table
CREATE TABLE IF NOT EXISTS "settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" varchar(50) NOT NULL UNIQUE,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS "idx_settings_category" ON "settings" ("category");

-- Insert default settings
INSERT INTO "settings" ("category", "data") VALUES
('general', '{
  "siteName": "LUXPHONE",
  "siteDescription": "Premium Smartphone Store",
  "contactEmail": "support@luxphone.com",
  "contactPhone": "+84 123 456 789"
}'::jsonb),
('payment', '{
  "stripeEnabled": true,
  "codEnabled": true,
  "bankTransferEnabled": false
}'::jsonb),
('shipping', '{
  "freeShippingThreshold": 10000000,
  "standardShippingFee": 30000,
  "expressShippingFee": 60000
}'::jsonb),
('email', '{
  "orderConfirmationEnabled": true,
  "shipmentNotificationEnabled": true,
  "promotionalEmailsEnabled": false
}'::jsonb)
ON CONFLICT (category) DO NOTHING;
