import postgres from 'postgres';
import 'dotenv/config';

const sql = postgres(process.env.DATABASE_URL!, {
  ssl: 'require',
});

async function migrate() {
  console.log('🚀 Starting database migration...\n');

  try {
    // Drop existing tables if they exist (from other projects)
    console.log('📦 Dropping old tables if exist...');
    await sql`DROP TABLE IF EXISTS clicks_tracking CASCADE`;
    await sql`DROP TABLE IF EXISTS registrations CASCADE`;
    console.log('✓ Old tables dropped\n');

    // Create ENUMs
    console.log('📦 Creating ENUMs...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('customer', 'admin', 'super_admin');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;
    await sql`
      DO $$ BEGIN
        CREATE TYPE order_status AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;
    await sql`
      DO $$ BEGIN
        CREATE TYPE product_status AS ENUM ('active', 'draft', 'out_of_stock');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;
    console.log('✓ ENUMs created\n');

    // Create Users table
    console.log('📦 Creating users table...');
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        phone VARCHAR(20),
        role user_role DEFAULT 'customer' NOT NULL,
        avatar TEXT,
        is_active BOOLEAN DEFAULT true NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ users table created\n');

    // Create Categories table
    console.log('📦 Creating categories table...');
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(120) NOT NULL UNIQUE,
        description TEXT,
        image TEXT,
        parent_id UUID,
        sort_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ categories table created\n');

    // Create Products table
    console.log('📦 Creating products table...');
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(280) NOT NULL UNIQUE,
        description TEXT,
        short_description VARCHAR(500),
        price NUMERIC(10, 2) NOT NULL,
        compare_at_price NUMERIC(10, 2),
        sku VARCHAR(50) UNIQUE,
        stock INTEGER DEFAULT 0 NOT NULL,
        category_id UUID REFERENCES categories(id),
        status product_status DEFAULT 'active' NOT NULL,
        is_featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ products table created\n');

    // Create Product Images table
    console.log('📦 Creating product_images table...');
    await sql`
      CREATE TABLE IF NOT EXISTS product_images (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL REFERENCES products(id),
        url TEXT NOT NULL,
        alt VARCHAR(255),
        sort_order INTEGER DEFAULT 0,
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ product_images table created\n');

    // Create Addresses table
    console.log('📦 Creating addresses table...');
    await sql`
      CREATE TABLE IF NOT EXISTS addresses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id),
        full_name VARCHAR(200) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        address_line_1 VARCHAR(255) NOT NULL,
        address_line_2 VARCHAR(255),
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100),
        postal_code VARCHAR(20),
        country VARCHAR(100) DEFAULT 'Vietnam' NOT NULL,
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ addresses table created\n');

    // Create Orders table
    console.log('📦 Creating orders table...');
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_number VARCHAR(50) NOT NULL UNIQUE,
        user_id UUID NOT NULL REFERENCES users(id),
        status order_status DEFAULT 'pending' NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        shipping_fee NUMERIC(10, 2) DEFAULT 0,
        discount NUMERIC(10, 2) DEFAULT 0,
        total NUMERIC(10, 2) NOT NULL,
        shipping_address_id UUID REFERENCES addresses(id),
        notes TEXT,
        paid_at TIMESTAMP,
        shipped_at TIMESTAMP,
        delivered_at TIMESTAMP,
        cancelled_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ orders table created\n');

    // Create Order Items table
    console.log('📦 Creating order_items table...');
    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id),
        product_id UUID NOT NULL REFERENCES products(id),
        product_name VARCHAR(255) NOT NULL,
        product_image TEXT,
        price NUMERIC(10, 2) NOT NULL,
        quantity INTEGER NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `;
    console.log('✓ order_items table created\n');

    console.log('✅ All tables created successfully!\n');

    // Insert sample data
    console.log('📦 Inserting sample categories...');
    await sql`
      INSERT INTO categories (name, slug, description, is_active) VALUES
        ('Bags', 'bags', 'Luxury handbags and accessories', true),
        ('Ready-to-Wear', 'ready-to-wear', 'Couture fashion and clothing', true),
        ('Shoes', 'shoes', 'Designer footwear collection', true),
        ('Accessories', 'accessories', 'Luxury accessories and jewelry', true),
        ('Fragrance', 'fragrance', 'Exclusive perfumes and scents', true),
        ('Beauty', 'beauty', 'Makeup and skincare products', true)
      ON CONFLICT (slug) DO NOTHING
    `;
    console.log('✓ Sample categories inserted\n');

    console.log('📦 Inserting sample products...');
    const [bagsCategory] = await sql`SELECT id FROM categories WHERE slug = 'bags' LIMIT 1`;
    const [fashionCategory] = await sql`SELECT id FROM categories WHERE slug = 'ready-to-wear' LIMIT 1`;

    if (bagsCategory && fashionCategory) {
      await sql`
        INSERT INTO products (name, slug, description, price, stock, category_id, status, is_featured) VALUES
          ('Lady Dior Medium Bag', 'lady-dior-medium-bag', 'The iconic Lady Dior bag in medium size, crafted in supple cannage lambskin.', 5500.00, 12, ${bagsCategory.id}, 'active', true),
          ('Lady Dior Mini Bag', 'lady-dior-mini-bag', 'The Lady Dior in mini size, perfect for evening occasions.', 4200.00, 8, ${bagsCategory.id}, 'active', true),
          ('Silk Evening Dress', 'silk-evening-dress', 'Elegant silk evening dress from the latest collection.', 8200.00, 5, ${fashionCategory.id}, 'active', true),
          ('Couture Gown', 'couture-gown', 'Exquisite handcrafted couture gown with intricate detailing.', 12500.00, 3, ${fashionCategory.id}, 'active', true)
        ON CONFLICT (slug) DO NOTHING
      `;
      console.log('✓ Sample products inserted\n');
    }

    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await sql.end();
  }
}

migrate();
