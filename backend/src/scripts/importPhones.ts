import { db, queryClient } from "../db/index.js";
import { categories, products } from "../db/schema.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PhoneProduct {
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  sku: string;
  stock: number;
  isFeatured: boolean;
  specs: Record<string, string>;
  images: string[];
}

interface Category {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

interface PhoneData {
  categories: Category[];
  products: PhoneProduct[];
}

async function importPhones() {
  console.log("🚀 Starting phone products import...\n");

  try {
    // Read JSON data
    const dataPath = path.join(__dirname, "phoneProducts.json");
    const fileContent = await fs.readFile(dataPath, "utf-8");
    const data: PhoneData = JSON.parse(fileContent);

    console.log(
      `📦 Found ${data.categories.length} categories and ${data.products.length} products\n`
    );

    // Clear existing data
    console.log("🧹 Clearing existing products and categories...");
    await queryClient`DELETE FROM product_images`;
    await queryClient`DELETE FROM products`;
    await queryClient`DELETE FROM categories`;
    console.log("✓ Cleared old data\n");

    // Insert categories
    console.log("📁 Inserting categories...");
    const categoryMap = new Map<string, string>();

    for (const cat of data.categories) {
      const [inserted] = await db
        .insert(categories)
        .values({
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          sortOrder: cat.sortOrder,
          isActive: true,
        })
        .returning();
      categoryMap.set(cat.slug, inserted.id);
      console.log(`  ✓ ${cat.name} (${cat.slug})`);
    }
    console.log(`✓ Inserted ${data.categories.length} categories\n`);

    // Insert products
    console.log("📱 Inserting products...");
    let insertedCount = 0;

    for (const product of data.products) {
      const categoryId = categoryMap.get(product.categorySlug);
      if (!categoryId) {
        console.log(`  ⚠️  Skipping ${product.name} - category not found`);
        continue;
      }

      await db.insert(products).values({
        name: product.name,
        slug: product.slug,
        description: product.description,
        shortDescription: product.shortDescription,
        price: product.price.toString(),
        compareAtPrice: product.compareAtPrice
          ? product.compareAtPrice.toString()
          : null,
        sku: product.sku,
        stock: product.stock,
        categoryId,
        status: "active",
        isFeatured: product.isFeatured,
      });

      insertedCount++;
      const icon = product.isFeatured ? "⭐" : "  ";
      console.log(
        `  ${icon} ${product.name} - ${product.price.toLocaleString("vi-VN")}đ`
      );
    }

    console.log(`✓ Inserted ${insertedCount} products\n`);

    // Summary
    console.log("═══════════════════════════════════════");
    console.log("✅ IMPORT COMPLETED SUCCESSFULLY!");
    console.log("═══════════════════════════════════════");
    console.log(`📊 Summary:`);
    console.log(`   Categories: ${data.categories.length}`);
    console.log(`   Products: ${insertedCount}`);
    console.log(
      `   Featured: ${data.products.filter((p) => p.isFeatured).length}`
    );
    console.log("═══════════════════════════════════════\n");
  } catch (error) {
    console.error("❌ Import failed:", error);
    throw error;
  } finally {
    await queryClient.end();
  }
}

importPhones();
