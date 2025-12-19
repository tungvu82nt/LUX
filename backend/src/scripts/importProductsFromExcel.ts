import { db } from '../db/index.js';
import { products, categories, productImages } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import logger from '../utils/logger.js';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ExcelProduct {
  Ten_San_Pham: string;
  Ten_Rut_Gon: string;
  Thuong_Hieu: string;
  Danh_Muc: string;
  Gia: number | string;
  Gia_Hien_Thi: string;
  Mo_Ta_Ngan: string;
  Mo_Ta_Chi_Tiet: string;
  Thong_So_Ky_Thuat: string;
  Link_Dat_Hang: string;
  Link_Hinh_Anh: string;
  Trang_Thai: string;
  So_Luong_Ton: number | string;
  Danh_Gia_Sao: number | string;
  So_Luong_Danh_Gia: number | string;
  Ghi_Chu: string;
}

/**
 * Generate slug from Vietnamese text
 */
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Replace multiple hyphens with single
}

/**
 * Parse price from Vietnamese format
 */
function parsePrice(price: number | string): number {
  if (typeof price === 'number') {
    return price;
  }
  
  // Remove all non-numeric characters except decimal point
  const cleaned = String(price)
    .replace(/[^\d.,]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Get or create category
 */
async function getOrCreateCategory(categoryName: string): Promise<string | null> {
  if (!categoryName || categoryName.trim() === '') {
    return null;
  }

  const slug = generateSlug(categoryName);
  
  // Try to find existing category
  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  if (existing.length > 0) {
    return existing[0].id;
  }

  // Create new category
  const [newCategory] = await db
    .insert(categories)
    .values({
      name: categoryName.trim(),
      slug,
      description: null,
      image: null,
      parentId: null,
      sortOrder: 0,
      isActive: true,
    })
    .returning();

  logger.info(`Created category: ${categoryName} (${slug})`);
  return newCategory.id;
}

/**
 * Import products from Excel file
 */
async function importProductsFromExcel() {
  try {
    // Excel file is in D:\Tool\WEB\LOVABLE\excel\
    const excelPath = 'D:\\Tool\\WEB\\LOVABLE\\excel\\CSDL_TuVanBanHang_Chatbot.xlsx';
    
    // Verify file exists
    const fs = await import('fs');
    if (!fs.existsSync(excelPath)) {
      throw new Error(`Excel file not found at: ${excelPath}`);
    }
    logger.info(`Reading Excel file: ${excelPath}`);

    // Read Excel file
    const workbook = XLSX.readFile(excelPath);
    const sheetName = 'Danh_Sach_San_Pham';
    
    if (!workbook.SheetNames.includes(sheetName)) {
      throw new Error(`Sheet "${sheetName}" not found in Excel file`);
    }

    const worksheet = workbook.Sheets[sheetName];
    const data: ExcelProduct[] = XLSX.utils.sheet_to_json(worksheet);

    logger.info(`Found ${data.length} products in Excel`);

    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;

    for (const row of data) {
      try {
        // Skip if missing required fields
        if (!row.Ten_San_Pham || !row.Gia) {
          logger.warn(`Skipping row: Missing required fields`, { row });
          skipCount++;
          continue;
        }

        const productName = String(row.Ten_San_Pham).trim();
        const slug = generateSlug(productName);
        const price = parsePrice(row.Gia);
        
        // Skip if price is invalid
        if (price <= 0) {
          logger.warn(`Skipping product: Invalid price`, { productName, price: row.Gia });
          skipCount++;
          continue;
        }

        // Check if product already exists
        const existing = await db
          .select()
          .from(products)
          .where(eq(products.slug, slug))
          .limit(1);

        if (existing.length > 0) {
          logger.info(`Product already exists, skipping: ${productName}`);
          skipCount++;
          continue;
        }

        // Get or create category
        const categoryId = await getOrCreateCategory(row.Danh_Muc || '');

        // Parse stock
        let stock = 0;
        if (row.So_Luong_Ton) {
          const stockValue = typeof row.So_Luong_Ton === 'number' 
            ? row.So_Luong_Ton 
            : parseInt(String(row.So_Luong_Ton).replace(/[^\d]/g, '')) || 0;
          stock = stockValue;
        }

        // Determine status
        let status: 'active' | 'draft' | 'out_of_stock' = 'active';
        if (row.Trang_Thai) {
          const trangThai = String(row.Trang_Thai).toLowerCase();
          if (trangThai.includes('hết') || trangThai.includes('het')) {
            status = 'out_of_stock';
          } else if (stock === 0) {
            status = 'out_of_stock';
          }
        }

        // Create product
        const [newProduct] = await db
          .insert(products)
          .values({
            name: productName,
            slug,
            description: row.Mo_Ta_Chi_Tiet ? String(row.Mo_Ta_Chi_Tiet).trim() : null,
            shortDescription: row.Mo_Ta_Ngan ? String(row.Mo_Ta_Ngan).trim().substring(0, 500) : null,
            price: price.toString(),
            compareAtPrice: null, // Can be calculated later if needed
            sku: row.Link_Dat_Hang ? generateSlug(String(row.Link_Dat_Hang)).substring(0, 50) : null,
            stock,
            categoryId,
            status,
            isFeatured: false, // Can be set based on Danh_Gia_Sao or other criteria
          })
          .returning();

        logger.info(`Created product: ${productName} (${slug})`);

        // Add product image if available
        if (row.Link_Hinh_Anh && String(row.Link_Hinh_Anh).trim() !== '') {
          try {
            await db.insert(productImages).values({
              productId: newProduct.id,
              url: String(row.Link_Hinh_Anh).trim(),
              alt: productName,
              sortOrder: 0,
              isPrimary: true,
            });
            logger.info(`Added image for product: ${productName}`);
          } catch (imageError) {
            logger.warn(`Failed to add image for product ${productName}:`, imageError);
          }
        }

        successCount++;
      } catch (error) {
        logger.error(`Error importing product:`, { row, error });
        errorCount++;
      }
    }

    logger.info(`\n=== Import Summary ===`);
    logger.info(`✅ Successfully imported: ${successCount} products`);
    logger.info(`⏭️  Skipped: ${skipCount} products`);
    logger.info(`❌ Errors: ${errorCount} products`);
    logger.info(`📊 Total processed: ${data.length} rows`);

  } catch (error) {
    logger.error('Failed to import products from Excel:', error);
    throw error;
  }
}

// Run import if executed directly
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.includes('importProductsFromExcel')) {
  importProductsFromExcel()
    .then(() => {
      logger.info('✅ Import completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('❌ Import failed:', error);
      process.exit(1);
    });
}

export default importProductsFromExcel;

