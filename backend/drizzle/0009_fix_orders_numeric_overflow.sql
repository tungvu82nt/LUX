-- Fix numeric overflow in orders table
-- Increase precision from numeric(10,2) to numeric(15,2) for money fields
-- This allows values up to 9,999,999,999,999.99 VND (9 trillion+)

ALTER TABLE "orders" 
ALTER COLUMN "subtotal" TYPE numeric(15,2),
ALTER COLUMN "shipping_fee" TYPE numeric(15,2),
ALTER COLUMN "discount" TYPE numeric(15,2),
ALTER COLUMN "total" TYPE numeric(15,2);

COMMENT ON COLUMN "orders"."subtotal" IS 'Order subtotal in VND, supports up to 9 trillion';
COMMENT ON COLUMN "orders"."total" IS 'Order total in VND, supports up to 9 trillion';
