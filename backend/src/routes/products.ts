import { Router } from 'express';
import { db } from '../db/index.js';
import { products, categories, productImages } from '../db/schema.js';
import { eq, desc, and, ilike, sql, inArray } from 'drizzle-orm';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';
import { productSchema, updateProductSchema } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { isZodError, formatZodErrors } from '../utils/errorUtils.js';
import reviewController from '../controllers/reviewController.js';

/**
 * Type-safe interface for product update data
 * Replaces unsafe 'any' type for database updates
 */
interface ProductUpdateData {
  name?: string;
  slug?: string;
  description?: string | null;
  shortDescription?: string | null;
  price?: string;
  compareAtPrice?: string | null;
  sku?: string | null;
  stock?: number;
  categoryId?: string | null;
  status?: 'active' | 'draft' | 'out_of_stock';
  isFeatured?: boolean;
  updatedAt: Date;
}

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management and retrieval
 */

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get all products with pagination
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 12
 *         description: Number of products per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter products by category slug
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           default: active
 *           enum: [active, draft, out_of_stock]
 *         description: Filter products by status
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filter only featured products
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search products by name
 *     responses:
 *       200:
 *         description: List of products with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Failed to fetch products
 */

// GET /api/v1/products - Get all products with pagination
router.get('/', async (req, res) => {
  try {
    const { 
      page = '1', 
      limit = '12', 
      category,
      status = 'active',
      featured,
      search,
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Build conditions
    const conditions = [];
    
    if (status) {
      conditions.push(eq(products.status, status as 'active' | 'draft' | 'out_of_stock'));
    }
    
    if (featured === 'true') {
      conditions.push(eq(products.isFeatured, true));
    }

    if (search) {
      conditions.push(ilike(products.name, `%${search}%`));
    }

    if (category) {
      // Find category by slug
      const [categoryRecord] = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, category as string))
        .limit(1);
      
      if (categoryRecord) {
        conditions.push(eq(products.categoryId, categoryRecord.id));
      }
    }

    // Query products with category info
    const allProducts = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        sku: products.sku,
        stock: products.stock,
        status: products.status,
        isFeatured: products.isFeatured,
        createdAt: products.createdAt,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(products.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get primary images for all products
    const productIds = allProducts.map(p => p.id);
    const primaryImages = productIds.length > 0 
      ? await db
          .select()
          .from(productImages)
          .where(
            and(
              inArray(productImages.productId, productIds),
              eq(productImages.isPrimary, true)
            )
          )
      : [];

    // Get first image for products without primary image
    const productsWithoutPrimary = productIds.filter(
      id => !primaryImages.some(img => img.productId === id)
    );
    const firstImages = productsWithoutPrimary.length > 0
      ? await db
          .select()
          .from(productImages)
          .where(inArray(productImages.productId, productsWithoutPrimary))
          .orderBy(productImages.sortOrder)
      : [];

    // Combine all images
    const allImages = [...primaryImages, ...firstImages];
    
    // Create a map of productId -> image
    const imageMap = new Map<string, typeof productImages.$inferSelect>();
    allImages.forEach(img => {
      if (!imageMap.has(img.productId)) {
        imageMap.set(img.productId, img);
      }
    });

    // Attach images to products
    const productsWithImages = allProducts.map(product => ({
      ...product,
      images: imageMap.has(product.id) ? [imageMap.get(product.id)!] : [],
    }));

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json({
      success: true,
      data: productsWithImages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limitNum),
      },
    });
  } catch (error) {
    logger.error('Error fetching products:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch products' },
    });
  }
});

/**
 * @swagger
 * /api/v1/products/featured:
 *   get:
 *     summary: Get featured products
 *     tags: [Products]
 *     description: Retrieve up to 8 featured active products
 *     responses:
 *       200:
 *         description: List of featured products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *       500:
 *         description: Failed to fetch featured products
 */
// GET /api/v1/products/featured - Get featured products
router.get('/featured', async (req, res) => {
  try {
    const featuredProducts = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(
        eq(products.isFeatured, true),
        eq(products.status, 'active')
      ))
      .limit(8);

    // Get primary images for featured products
    const productIds = featuredProducts.map(p => p.id);
    const primaryImages = productIds.length > 0 
      ? await db
          .select()
          .from(productImages)
          .where(
            and(
              inArray(productImages.productId, productIds),
              eq(productImages.isPrimary, true)
            )
          )
      : [];

    // Get first image for products without primary image
    const productsWithoutPrimary = productIds.filter(
      id => !primaryImages.some(img => img.productId === id)
    );
    const firstImages = productsWithoutPrimary.length > 0
      ? await db
          .select()
          .from(productImages)
          .where(inArray(productImages.productId, productsWithoutPrimary))
          .orderBy(productImages.sortOrder)
      : [];

    // Combine all images
    const allImages = [...primaryImages, ...firstImages];
    
    // Create a map of productId -> image
    const imageMap = new Map<string, typeof productImages.$inferSelect>();
    allImages.forEach(img => {
      if (!imageMap.has(img.productId)) {
        imageMap.set(img.productId, img);
      }
    });

    // Attach images to products
    const productsWithImages = featuredProducts.map(product => ({
      ...product,
      images: imageMap.has(product.id) ? [imageMap.get(product.id)!] : [],
    }));

    res.json({
      success: true,
      data: productsWithImages,
    });
  } catch (error) {
    logger.error('Error fetching featured products:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch featured products' },
    });
  }
});

/**
 * @swagger
 * /api/v1/products/{slug}:
 *   get:
 *     summary: Get single product by slug
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Product slug to retrieve
 *     responses:
 *       200:
 *         description: Product details with images
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *       500:
 *         description: Failed to fetch product
 */
// GET /api/v1/products/:slug - Get single product by slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        sku: products.sku,
        stock: products.stock,
        status: products.status,
        isFeatured: products.isFeatured,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.slug, slug))
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    // Get product images
    const images = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(productImages.sortOrder);

    res.json({
      success: true,
      data: {
        ...product,
        images,
      },
    });
  } catch (error) {
    logger.error('Error fetching product:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch product' },
    });
  }
});

/**
 * @swagger
 * /api/v1/products:
 *   post:
 *     summary: Create a new product (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *               - price
 *               - stock
 *             properties:
 *               name:
 *                 type: string
 *                 description: Product name
 *               slug:
 *                 type: string
 *                 description: Product slug for URLs
 *               description:
 *                 type: string
 *                 description: Product description
 *               shortDescription:
 *                 type: string
 *                 description: Product short description
 *               price:
 *                 type: number
 *                 description: Product price
 *               compareAtPrice:
 *                 type: number
 *                 description: Compare at price (original price)
 *               sku:
 *                 type: string
 *                 description: Product SKU
 *               stock:
 *                 type: number
 *                 description: Available stock quantity
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *                 description: Category ID
 *               status:
 *                 type: string
 *                 enum: [active, draft, out_of_stock]
 *                 default: active
 *                 description: Product status
 *               isFeatured:
 *                 type: boolean
 *                 default: false
 *                 description: Is product featured
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Validation error or slug already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Failed to create product
 */
// POST /api/v1/products - Create product (Admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const validatedData = productSchema.parse(req.body);
    
    // Check if slug exists
    const existingSlug = await db
      .select()
      .from(products)
      .where(eq(products.slug, validatedData.slug))
      .limit(1);

    if (existingSlug.length > 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Product slug already exists' },
      });
    }

    // Check if category exists (if provided)
    if (validatedData.categoryId) {
      const category = await db
        .select()
        .from(categories)
        .where(eq(categories.id, validatedData.categoryId))
        .limit(1);

      if (category.length === 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'Category not found' },
        });
      }
    }

    const [newProduct] = await db
      .insert(products)
      .values({
        name: validatedData.name,
        slug: validatedData.slug,
        description: validatedData.description || null,
        shortDescription: validatedData.shortDescription || null,
        price: validatedData.price.toString(),
        compareAtPrice: validatedData.compareAtPrice ? validatedData.compareAtPrice.toString() : null,
        sku: validatedData.sku || null,
        stock: validatedData.stock,
        categoryId: validatedData.categoryId || null,
        status: validatedData.status,
        isFeatured: validatedData.isFeatured,
      })
      .returning();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      return res.status(400).json({
        success: false,
        error: { 
          message: 'Validation error', 
          details: formatZodErrors(error) 
        },
      });
    }
    logger.error('Error creating product:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create product' },
    });
  }
});

/**
 * @swagger
 * /api/v1/products/{id}:
 *   put:
 *     summary: Update a product (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Product ID to update
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       404:
 *         description: Product not found
 */
// PUT /api/v1/products/:id - Update product (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateProductSchema.parse(req.body);

    // Check if product exists
    const [existingProduct] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    // Check if slug is being changed and already exists
    if (validatedData.slug && validatedData.slug !== existingProduct.slug) {
      const slugExists = await db
        .select()
        .from(products)
        .where(eq(products.slug, validatedData.slug))
        .limit(1);

      if (slugExists.length > 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'Product slug already exists' },
        });
      }
    }

    // Check if category exists (if provided)
    if (validatedData.categoryId) {
      const category = await db
        .select()
        .from(categories)
        .where(eq(categories.id, validatedData.categoryId))
        .limit(1);

      if (category.length === 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'Category not found' },
        });
      }
    }

    // Prepare update data with proper typing
    const updateData: ProductUpdateData = {
      updatedAt: new Date(),
    };

    if (validatedData.name !== undefined) updateData.name = validatedData.name;
    if (validatedData.slug !== undefined) updateData.slug = validatedData.slug;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.shortDescription !== undefined) updateData.shortDescription = validatedData.shortDescription;
    if (validatedData.price !== undefined) updateData.price = validatedData.price.toString();
    if (validatedData.compareAtPrice !== undefined) updateData.compareAtPrice = validatedData.compareAtPrice ? validatedData.compareAtPrice.toString() : null;
    if (validatedData.sku !== undefined) updateData.sku = validatedData.sku;
    if (validatedData.stock !== undefined) updateData.stock = validatedData.stock;
    if (validatedData.categoryId !== undefined) updateData.categoryId = validatedData.categoryId;
    if (validatedData.status !== undefined) updateData.status = validatedData.status;
    if (validatedData.isFeatured !== undefined) updateData.isFeatured = validatedData.isFeatured;

    const [updatedProduct] = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      return res.status(400).json({
        success: false,
        error: { 
          message: 'Validation error', 
          details: formatZodErrors(error) 
        },
      });
    }
    logger.error('Error updating product:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update product' },
    });
  }
});

// DELETE /api/v1/products/:id - Delete product (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if product exists
    const [existingProduct] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    // Delete product images first (cascade should handle this, but explicit is better)
    await db
      .delete(productImages)
      .where(eq(productImages.productId, id));

    // Delete product
    await db
      .delete(products)
      .where(eq(products.id, id));

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: null,
    });
  } catch (error: unknown) {
    logger.error('Error deleting product:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete product' },
    });
  }
});

// GET /api/v1/products/:productId/reviews/user-status - Check if user has reviewed a product
router.get('/:productId/reviews/user-status', authenticate, reviewController.checkUserReviewStatus);

export default router;

