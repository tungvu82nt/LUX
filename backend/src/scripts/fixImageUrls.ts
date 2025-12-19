import { db } from '../db/index.js';
import { productImages } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import logger from '../utils/logger.js';

/**
 * Validate and fix image URLs
 */
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Fix common URL issues
 */
function fixImageUrl(url: string): string | null {
  let fixed = url.trim();
  
  // Remove leading/trailing whitespace
  fixed = fixed.trim();
  
  // Fix common issues
  // 1. Missing protocol
  if (!fixed.startsWith('http://') && !fixed.startsWith('https://')) {
    // Check if it's a relative path or invalid
    if (fixed.startsWith('//')) {
      fixed = 'https:' + fixed;
    } else if (fixed.startsWith('/')) {
      // Relative path - skip for now, might be local asset
      return null;
    } else if (fixed.includes('www.') || fixed.includes('.com') || fixed.includes('.net') || fixed.includes('.org')) {
      fixed = 'https://' + fixed;
    } else {
      // Invalid URL format
      return null;
    }
  }
  
  // 2. Fix double protocol
  fixed = fixed.replace(/^https?:\/\/https?:\/\//, 'https://');
  
  // 3. Fix malformed URLs like "httpsshopcom"
  if (fixed.includes('httpsshopcom') || fixed.includes('httpshopcom')) {
    // Try to fix common patterns
    fixed = fixed.replace(/https?shopcom/g, 'https://www.shop.com');
    fixed = fixed.replace(/https?:\/\/(www\.)?shop\.com/g, 'https://www.shop.com');
  }
  
  // 4. Validate final URL
  if (!isValidUrl(fixed)) {
    return null;
  }
  
  return fixed;
}

/**
 * Check if URL is accessible (basic check)
 */
async function checkUrlAccessibility(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Main function to fix image URLs
 */
async function fixImageUrls() {
  try {
    logger.info('🔍 Starting image URL validation and fix...\n');

    // Get all product images
    const allImages = await db.select().from(productImages);
    
    logger.info(`📊 Found ${allImages.length} product images to check\n`);

    let fixedCount = 0;
    let invalidCount = 0;
    let skippedCount = 0;
    const invalidUrls: Array<{ id: string; productId: string; url: string; reason: string }> = [];

    for (const image of allImages) {
      const originalUrl = image.url;
      
      // Check if URL is valid
      if (!isValidUrl(originalUrl)) {
        // Try to fix it
        const fixedUrl = fixImageUrl(originalUrl);
        
        if (fixedUrl) {
          // Check if fixed URL is accessible
          const isAccessible = await checkUrlAccessibility(fixedUrl);
          
          if (isAccessible) {
            // Update with fixed URL
            await db
              .update(productImages)
              .set({ url: fixedUrl })
              .where(eq(productImages.id, image.id));
            
            logger.info(`✅ Fixed: ${originalUrl.substring(0, 50)}... → ${fixedUrl.substring(0, 50)}...`);
            fixedCount++;
          } else {
            // Fixed URL format but not accessible
            invalidUrls.push({
              id: image.id,
              productId: image.productId,
              url: originalUrl,
              reason: 'Fixed format but not accessible (CORS or 404)',
            });
            logger.warn(`⚠️  Fixed format but not accessible: ${originalUrl.substring(0, 50)}...`);
            invalidCount++;
          }
        } else {
          // Cannot fix - invalid format
          invalidUrls.push({
            id: image.id,
            productId: image.productId,
            url: originalUrl,
            reason: 'Invalid URL format - cannot fix',
          });
          logger.warn(`❌ Invalid URL format: ${originalUrl.substring(0, 50)}...`);
          invalidCount++;
        }
      } else {
        // URL is valid format, check accessibility
        const isAccessible = await checkUrlAccessibility(originalUrl);
        
        if (!isAccessible) {
          // Try to find a better URL or use placeholder
          // For now, we'll mark it as invalid but keep it
          // Frontend will handle fallback to placeholder via onError handler
          invalidUrls.push({
            id: image.id,
            productId: image.productId,
            url: originalUrl,
            reason: 'Valid format but not accessible (CORS or 404) - Frontend will use placeholder fallback',
          });
          logger.warn(`⚠️  Valid format but not accessible: ${originalUrl.substring(0, 50)}... (Frontend will use placeholder)`);
          invalidCount++;
        } else {
          skippedCount++;
        }
      }
    }

    logger.info(`\n=== Fix Summary ===`);
    logger.info(`✅ Fixed: ${fixedCount} URLs`);
    logger.info(`⏭️  Skipped (valid): ${skippedCount} URLs`);
    logger.info(`❌ Invalid/Inaccessible: ${invalidCount} URLs`);
    logger.info(`📊 Total: ${allImages.length} URLs`);

    if (invalidUrls.length > 0) {
      logger.info(`\n⚠️  Invalid/Inaccessible URLs:`);
      invalidUrls.forEach((item, index) => {
        logger.info(`${index + 1}. Product ID: ${item.productId}`);
        logger.info(`   URL: ${item.url}`);
        logger.info(`   Reason: ${item.reason}\n`);
      });
    }

  } catch (error) {
    logger.error('Failed to fix image URLs:', error);
    throw error;
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.includes('fixImageUrls')) {
  fixImageUrls()
    .then(() => {
      logger.info('✅ Image URL fix completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('❌ Image URL fix failed:', error);
      process.exit(1);
    });
}

export default fixImageUrls;

