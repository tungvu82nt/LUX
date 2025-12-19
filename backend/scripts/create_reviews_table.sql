-- Create product_reviews table if not exists
CREATE TABLE IF NOT EXISTS "product_reviews" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "product_id" uuid NOT NULL,
    "user_id" uuid NOT NULL,
    "rating" integer NOT NULL,
    "review" text NOT NULL,
    "is_approved" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create wishlists table if not exists
CREATE TABLE IF NOT EXISTS "wishlists" (
    "user_id" uuid NOT NULL,
    "product_id" uuid NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("user_id", "product_id")
);

-- Add foreign key constraints (only if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'product_reviews_product_id_products_id_fk') THEN
        ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_product_id_products_id_fk" 
        FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'product_reviews_user_id_users_id_fk') THEN
        ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_user_id_users_id_fk" 
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wishlists_user_id_users_id_fk') THEN
        ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_user_id_users_id_fk" 
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wishlists_product_id_products_id_fk') THEN
        ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_product_id_products_id_fk" 
        FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
END $$;
