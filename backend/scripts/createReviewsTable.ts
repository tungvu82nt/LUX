/**
 * Script to create product_reviews and wishlists tables
 */
import "dotenv/config";
import postgres from 'postgres';

async function createTables() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL not found in environment');
    process.exit(1);
  }

  const sql = postgres(databaseUrl);

  console.log('🔄 Creating product_reviews and wishlists tables...');

  try {
    // Create product_reviews table
    await sql`
      CREATE TABLE IF NOT EXISTS "product_reviews" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "product_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "rating" integer NOT NULL,
        "review" text NOT NULL,
        "is_approved" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `;
    console.log('✅ product_reviews table created/verified');

    // Create wishlists table
    await sql`
      CREATE TABLE IF NOT EXISTS "wishlists" (
        "user_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        PRIMARY KEY ("user_id", "product_id")
      )
    `;
    console.log('✅ wishlists table created/verified');

    // Add foreign key constraints (ignore if already exist)
    try {
      await sql`
        ALTER TABLE "product_reviews" 
        ADD CONSTRAINT "product_reviews_product_id_products_id_fk" 
        FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE
      `;
      console.log('✅ product_reviews.product_id FK added');
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('ℹ️  product_reviews.product_id FK already exists');
      } else {
        console.error('⚠️  FK error:', e.message);
      }
    }

    try {
      await sql`
        ALTER TABLE "product_reviews" 
        ADD CONSTRAINT "product_reviews_user_id_users_id_fk" 
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      `;
      console.log('✅ product_reviews.user_id FK added');
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('ℹ️  product_reviews.user_id FK already exists');
      } else {
        console.error('⚠️  FK error:', e.message);
      }
    }

    try {
      await sql`
        ALTER TABLE "wishlists" 
        ADD CONSTRAINT "wishlists_user_id_users_id_fk" 
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      `;
      console.log('✅ wishlists.user_id FK added');
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('ℹ️  wishlists.user_id FK already exists');
      } else {
        console.error('⚠️  FK error:', e.message);
      }
    }

    try {
      await sql`
        ALTER TABLE "wishlists" 
        ADD CONSTRAINT "wishlists_product_id_products_id_fk" 
        FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE
      `;
      console.log('✅ wishlists.product_id FK added');
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('ℹ️  wishlists.product_id FK already exists');
      } else {
        console.error('⚠️  FK error:', e.message);
      }
    }

    console.log('\n🎉 All tables created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

createTables();
