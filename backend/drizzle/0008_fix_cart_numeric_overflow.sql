-- Fix numeric overflow in carts table
-- Increase precision from numeric(10,2) to numeric(15,2)
-- This allows values up to 9,999,999,999,999.99 (9 trillion+)

ALTER TABLE "carts" 
ALTER COLUMN "total_amount" TYPE numeric(15,2);

COMMENT ON COLUMN "carts"."total_amount" IS 'Total cart amount in VND, supports up to 9 trillion';
