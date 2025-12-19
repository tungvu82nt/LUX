import { Router } from 'express';
import { db } from '../db/index.js';
import { addresses } from '../db/schema.js';
import { eq, and, desc, ne, sql } from 'drizzle-orm';
import { authenticate } from '../middlewares/authMiddleware.js';
import { z } from 'zod';
import logger from '../utils/logger.js';
import { formatZodErrors } from '../utils/errorUtils.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Addresses
 *   description: Address management endpoints
 */

/**
 * @swagger
 * /api/v1/addresses:
 *   get:
 *     summary: Get all addresses for current user
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved addresses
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
 *                     $ref: '#/components/schemas/Address'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/addresses/{id}:
 *   get:
 *     summary: Get single address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Address ID
 *     responses:
 *       200:
 *         description: Successfully retrieved address
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Address'
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/addresses:
 *   post:
 *     summary: Create new address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 200
 *                 description: Full name
 *               phone:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 20
 *                 description: Phone number
 *               addressLine1:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *                 description: Address line 1
 *               addressLine2:
 *                 type: string
 *                 maxLength: 255
 *                 nullable: true
 *                 description: Address line 2
 *               city:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: City
 *               state:
 *                 type: string
 *                 maxLength: 100
 *                 nullable: true
 *                 description: State/Province
 *               postalCode:
 *                 type: string
 *                 maxLength: 20
 *                 nullable: true
 *                 description: Postal/ZIP code
 *               country:
 *                 type: string
 *                 maxLength: 100
 *                 default: Vietnam
 *                 description: Country
 *               isDefault:
 *                 type: boolean
 *                 default: false
 *                 description: Whether this is the default address
 *             required:
 *               - fullName
 *               - phone
 *               - addressLine1
 *               - city
 *     responses:
 *       201:
 *         description: Address created successfully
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
 *                   $ref: '#/components/schemas/Address'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/addresses/{id}:
 *   put:
 *     summary: Update address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Address ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 200
 *                 description: Full name
 *               phone:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 20
 *                 description: Phone number
 *               addressLine1:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *                 description: Address line 1
 *               addressLine2:
 *                 type: string
 *                 maxLength: 255
 *                 nullable: true
 *                 description: Address line 2
 *               city:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: City
 *               state:
 *                 type: string
 *                 maxLength: 100
 *                 nullable: true
 *                 description: State/Province
 *               postalCode:
 *                 type: string
 *                 maxLength: 20
 *                 nullable: true
 *                 description: Postal/ZIP code
 *               country:
 *                 type: string
 *                 maxLength: 100
 *                 description: Country
 *               isDefault:
 *                 type: boolean
 *                 description: Whether this is the default address
 *     responses:
 *       200:
 *         description: Address updated successfully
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
 *                   $ref: '#/components/schemas/Address'
 *       400:
 *         description: Validation error
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/addresses/{id}:
 *   delete:
 *     summary: Delete address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Address ID
 *     responses:
 *       200:
 *         description: Address deleted successfully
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
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

// Address validation schema
const addressSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(200),
  phone: z.string().min(1, 'Phone is required').max(20),
  addressLine1: z.string().min(1, 'Address line 1 is required').max(255),
  addressLine2: z.string().max(255).optional().nullable(),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().max(100).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  country: z.string().max(100).default('Vietnam'),
  isDefault: z.boolean().default(false),
});

const updateAddressSchema = addressSchema.partial();

// GET /api/v1/addresses - Get all addresses for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user!.userId;

    const userAddresses = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, userId))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));

    res.json({
      success: true,
      data: userAddresses,
    });
  } catch (error) {
    logger.error('Error fetching addresses:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch addresses' },
    });
  }
});

// GET /api/v1/addresses/:id - Get single address
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const [address] = await db
      .select()
      .from(addresses)
      .where(and(
        eq(addresses.id, id),
        eq(addresses.userId, userId)
      ))
      .limit(1);

    if (!address) {
      return res.status(404).json({
        success: false,
        error: { message: 'Address not found' },
      });
    }

    res.json({
      success: true,
      data: address,
    });
  } catch (error) {
    logger.error('Error fetching address:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch address' },
    });
  }
});

// POST /api/v1/addresses - Create new address
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const validatedData = addressSchema.parse(req.body);

    // If this is set as default, unset other default addresses
    if (validatedData.isDefault) {
      await db
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, userId));
    }

    const [newAddress] = await db
      .insert(addresses)
      .values({
        userId,
        fullName: validatedData.fullName,
        phone: validatedData.phone,
        addressLine1: validatedData.addressLine1,
        addressLine2: validatedData.addressLine2 || null,
        city: validatedData.city,
        state: validatedData.state || null,
        postalCode: validatedData.postalCode || null,
        country: validatedData.country,
        isDefault: validatedData.isDefault,
      })
      .returning();

    res.status(201).json({
      success: true,
      message: 'Address created successfully',
      data: newAddress,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          details: formatZodErrors(error),
        },
      });
    }
    logger.error('Error creating address:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create address' },
    });
  }
});

// PUT /api/v1/addresses/:id - Update address
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const validatedData = updateAddressSchema.parse(req.body);

    // Check if address exists and belongs to user
    const [existing] = await db
      .select()
      .from(addresses)
      .where(and(
        eq(addresses.id, id),
        eq(addresses.userId, userId)
      ))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { message: 'Address not found' },
      });
    }

    // If setting as default, unset other default addresses
    if (validatedData.isDefault === true) {
      await db
        .update(addresses)
        .set({ isDefault: false })
        .where(and(
          eq(addresses.userId, userId),
          sql`${addresses.id} != ${id}` // Exclude current address
        ));
    }

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (validatedData.fullName !== undefined) updateData.fullName = validatedData.fullName;
    if (validatedData.phone !== undefined) updateData.phone = validatedData.phone;
    if (validatedData.addressLine1 !== undefined) updateData.addressLine1 = validatedData.addressLine1;
    if (validatedData.addressLine2 !== undefined) updateData.addressLine2 = validatedData.addressLine2;
    if (validatedData.city !== undefined) updateData.city = validatedData.city;
    if (validatedData.state !== undefined) updateData.state = validatedData.state;
    if (validatedData.postalCode !== undefined) updateData.postalCode = validatedData.postalCode;
    if (validatedData.country !== undefined) updateData.country = validatedData.country;
    if (validatedData.isDefault !== undefined) updateData.isDefault = validatedData.isDefault;

    const [updatedAddress] = await db
      .update(addresses)
      .set(updateData)
      .where(eq(addresses.id, id))
      .returning();

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: updatedAddress,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          details: formatZodErrors(error),
        },
      });
    }
    logger.error('Error updating address:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update address' },
    });
  }
});

// DELETE /api/v1/addresses/:id - Delete address
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    // Check if address exists and belongs to user
    const [existing] = await db
      .select()
      .from(addresses)
      .where(and(
        eq(addresses.id, id),
        eq(addresses.userId, userId)
      ))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { message: 'Address not found' },
      });
    }

    await db
      .delete(addresses)
      .where(eq(addresses.id, id));

    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: null,
    });
  } catch (error) {
    logger.error('Error deleting address:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete address' },
    });
  }
});

export default router;

