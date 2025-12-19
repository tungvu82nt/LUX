import { Router } from 'express';
import { db } from '../db/index.js';
import { categories } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';
import { categorySchema } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { z, ZodError } from 'zod';
import { formatZodErrors } from '../utils/errorUtils.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Category management endpoints
 */

/**
 * @swagger
 * /api/v1/categories:
 *   get:
 *     summary: Get all categories
 *     tags: [Categories]
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filter categories by active status
 *     responses:
 *       200:
 *         description: Successfully retrieved categories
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
 *                     $ref: '#/components/schemas/Category'
 *                 count:
 *                   type: integer
 *                   description: Total number of categories
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/categories/{slug}:
 *   get:
 *     summary: Get single category by slug
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Category slug
 *     responses:
 *       200:
 *         description: Successfully retrieved category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       404:
 *         description: Category not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/categories:
 *   post:
 *     summary: Create category (Admin only)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Category name
 *               slug:
 *                 type: string
 *                 description: Category slug (URL friendly)
 *               description:
 *                 type: string
 *                 nullable: true
 *                 description: Category description
 *               image:
 *                 type: string
 *                 nullable: true
 *                 description: Category image URL
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: Whether the category is active
 *               sortOrder:
 *                 type: integer
 *                 default: 0
 *                 description: Sort order for the category
 *               parentId:
 *                 type: string
 *                 format: uuid
 *                 nullable: true
 *                 description: Parent category ID (for subcategories)
 *             required:
 *               - name
 *               - slug
 *     responses:
 *       201:
 *         description: Category created successfully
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
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Validation error or category slug already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/categories/{id}:
 *   put:
 *     summary: Update category (Admin only)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Category name
 *               slug:
 *                 type: string
 *                 description: Category slug (URL friendly)
 *               description:
 *                 type: string
 *                 nullable: true
 *                 description: Category description
 *               image:
 *                 type: string
 *                 nullable: true
 *                 description: Category image URL
 *               isActive:
 *                 type: boolean
 *                 description: Whether the category is active
 *               sortOrder:
 *                 type: integer
 *                 description: Sort order for the category
 *               parentId:
 *                 type: string
 *                 format: uuid
 *                 nullable: true
 *                 description: Parent category ID (for subcategories)
 *     responses:
 *       200:
 *         description: Category updated successfully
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
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Category not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/categories/{id}:
 *   delete:
 *     summary: Delete category (Admin only)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category deleted successfully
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
 *                   type: null
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Category not found
 *       500:
 *         description: Internal server error
 */

// GET /api/v1/categories - Get all categories
router.get('/', async (req, res) => {
  try {
    const activeOnly = req.query.active === 'true';

    const data = await db.query.categories.findMany({
      orderBy: (categories, { asc }) => [asc(categories.sortOrder)],
      where: activeOnly ? eq(categories.isActive, true) : undefined,
    });

    res.json({
      success: true,
      data: data,
      count: data.length,
    });
  } catch (error) {
    logger.error('Error fetching categories:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch categories' },
    });
  }
});

// GET /api/v1/categories/:slug - Get single category by slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const category = await db.query.categories.findFirst({
      where: eq(categories.slug, slug),
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: { message: 'Category not found' },
      });
    }

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    logger.error('Error fetching category:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch category' },
    });
  }
});

// POST /api/v1/categories - Create category (Admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const validatedData = categorySchema.parse(req.body);
    
    // Check if slug exists
    const existing = await db.query.categories.findFirst({
      where: eq(categories.slug, validatedData.slug),
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: { message: 'Category slug already exists' },
      });
    }

    const [newCategory] = await db
      .insert(categories)
      .values({
        ...validatedData,
        image: validatedData.image || null,
        description: validatedData.description || null,
        parentId: validatedData.parentId ? String(validatedData.parentId) : null,
      })
      .returning();

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { message: 'Validation error', details: formatZodErrors(error) },
      });
    }
    logger.error('Error creating category:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create category' },
    });
  }
});

// PUT /api/v1/categories/:id - Update category (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = categorySchema.partial().parse(req.body);

    const [updatedCategory] = await db
      .update(categories)
      .set({
        ...validatedData,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, id))
      .returning();

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        error: { message: 'Category not found' },
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { message: 'Validation error', details: formatZodErrors(error) },
      });
    }
    logger.error('Error updating category:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update category' },
    });
  }
});

// DELETE /api/v1/categories/:id - Delete category (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if category exists
    const existing = await db.query.categories.findFirst({
        where: eq(categories.id, id)
    });
    
    if (!existing) {
        return res.status(404).json({
            success: false,
            error: { message: 'Category not found' }
        });
    }

    await db.delete(categories).where(eq(categories.id, id));

    res.json({
      success: true,
      message: 'Category deleted successfully',
      data: null,
    });
  } catch (error) {
    logger.error('Error deleting category:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete category' },
    });
  }
});

export default router;
