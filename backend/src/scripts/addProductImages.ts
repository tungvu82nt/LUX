import { db, queryClient } from '../db/index.js';
import { productImages, products } from '../db/schema.js';
import { eq } from 'drizzle-orm';

// Placeholder images - có thể thay bằng Google Drive links sau
const placeholderImages = {
  'IP15PM-256-NT': [
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=1000&fit=crop', // iPhone 15 Pro
    'https://images.unsplash.com/photo-1696446702591-4b9ec97d2b14?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1695653422715-991ec3a0db7a?w=800&h=1000&fit=crop',
  ],
  'IP14P-128-DB': [
    'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=800&h=1000&fit=crop', // iPhone 14 Pro
    'https://images.unsplash.com/photo-1678911820864-e2c567c655d7?w=800&h=1000&fit=crop',
  ],
  'S24U-512-TG': [
    'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=1000&fit=crop', // Samsung
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=800&h=1000&fit=crop',
  ],
  'ZF5-256-PB': [
    'https://images.unsplash.com/photo-1610792516307-ea5acd9c3b00?w=800&h=1000&fit=crop', // Galaxy Fold
    'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800&h=1000&fit=crop',
  ],
  'X14P-512-BK': [
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=1000&fit=crop', // Xiaomi
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=1000&fit=crop',
  ],
  'RN13P-256-WH': [
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&h=1000&fit=crop', // Redmi
    'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800&h=1000&fit=crop',
  ],
  'FX7U-512-OB': [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=1000&fit=crop', // OPPO
    'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800&h=1000&fit=crop',
  ],
  'R11P-256-PG': [
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800&h=1000&fit=crop',
  ],
  'HM6P-512-EG': [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=1000&fit=crop', // Honor
    'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800&h=1000&fit=crop',
  ],
  'H90P-256-SS': [
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=1000&fit=crop',
  ],
};

async function addProductImages() {
  console.log('🖼️  Adding product images...\n');

  try {
    // Clear existing images
    console.log('🧹 Clearing existing images...');
    await queryClient`DELETE FROM product_images`;
    console.log('✓ Cleared\n');

    let totalAdded = 0;

    for (const [sku, imageUrls] of Object.entries(placeholderImages)) {
      // Find product by SKU
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.sku, sku))
        .limit(1);

      if (!product) {
        console.log(`  ⚠️  Product with SKU ${sku} not found, skipping...`);
        continue;
      }

      // Insert images
      for (let i = 0; i < imageUrls.length; i++) {
        await db.insert(productImages).values({
          productId: product.id,
          url: imageUrls[i],
          alt: `${product.name} - View ${i + 1}`,
          sortOrder: i,
          isPrimary: i === 0, // First image is primary
        });
      }

      totalAdded += imageUrls.length;
      console.log(`  ✓ ${product.name}: Added ${imageUrls.length} images`);
    }

    console.log('\n═══════════════════════════════════════');
    console.log('✅ IMAGES ADDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log(`📊 Total images added: ${totalAdded}`);
    console.log('═══════════════════════════════════════\n');
    console.log('💡 TIP: Thay thế bằng Google Drive links trong placeholderImages object');
    console.log('   Format: https://drive.google.com/uc?export=view&id=FILE_ID\n');

  } catch (error) {
    console.error('❌ Failed to add images:', error);
    throw error;
  } finally {
    await queryClient.end();
  }
}

addProductImages();
