import { Router } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, and, or, ilike, sql, desc } from 'drizzle-orm';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';
import { hashPassword, verifyPassword } from '../services/authService.js';
import { passwordChangeLimiter } from '../middlewares/rateLimiter.js';
import logger from '../utils/logger.js';
import { z, ZodError } from 'zod';
import { formatZodErrors } from '../utils/errorUtils.js';

const router = Router();

// Update profile validation schema
const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional().nullable(),
  avatar: z.string().url().optional().nullable(),
});

// Change password validation schema
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
});

/**
 * @swagger
 * /api/v1/users/me: 
 *   get: 
 *     summary: Get current user profile
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     responses: 
 *       200: 
 *         description: User profile retrieved successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to fetch user profile
 */
// GET /api/v1/users/me - Get current user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const userId = req.user!.userId;

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        avatar: users.avatar,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error('Error fetching user profile:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch user profile' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users/me: 
 *   put: 
 *     summary: Update current user profile
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     requestBody: 
 *       required: true
 *       content: 
 *         application/json: 
 *           schema: 
 *             type: object
 *             properties: 
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 maxLength: 20
 *                 nullable: true
 *               avatar:
 *                 type: string
 *                 format: uri
 *                 nullable: true
 *             example: 
 *               firstName: "John"
 *               lastName: "Doe"
 *               phone: "+1234567890"
 *     responses: 
 *       200: 
 *         description: Profile updated successfully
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
 *                   $ref: '#/components/schemas/User'
 *       400: 
 *         description: Validation error
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to update profile
 */
// PUT /api/v1/users/me - Update current user profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const validatedData = updateProfileSchema.parse(req.body);

    // Check if user exists
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (validatedData.firstName !== undefined) updateData.firstName = validatedData.firstName;
    if (validatedData.lastName !== undefined) updateData.lastName = validatedData.lastName;
    if (validatedData.phone !== undefined) updateData.phone = validatedData.phone || null;
    if (validatedData.avatar !== undefined) updateData.avatar = validatedData.avatar || null;

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        avatar: users.avatar,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          details: formatZodErrors(error),
        },
      });
    }
    logger.error('Error updating profile:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update profile' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users/me/password: 
 *   put: 
 *     summary: Change current user's password
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     requestBody: 
 *       required: true
 *       content: 
 *         application/json: 
 *           schema: 
 *             type: object
 *             properties: 
 *               currentPassword:
 *                 type: string
 *                 minLength: 1
 *                 description: Current password
 *               newPassword:
 *                 type: string
 *                 minLength: 8
 *                 description: New password must contain at least one uppercase letter, one lowercase letter, and one number
 *             required: ["currentPassword", "newPassword"]
 *             example: 
 *               currentPassword: "OldPassword123"
 *               newPassword: "NewPassword456"
 *     responses: 
 *       200: 
 *         description: Password changed successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400: 
 *         description: Validation error or current password is incorrect
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to change password
 */
// PUT /api/v1/users/me/password - Change password
router.put('/me/password', authenticate, passwordChangeLimiter, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const validatedData = changePasswordSchema.parse(req.body);

    // Get current user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    // Verify current password
    const isValidPassword = await verifyPassword(validatedData.currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        error: { message: 'Current password is incorrect' },
      });
    }

    // Hash new password
    const hashedPassword = await hashPassword(validatedData.newPassword);

    // Update password
    await db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          details: formatZodErrors(error),
        },
      });
    }
    logger.error('Error changing password:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to change password' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users: 
 *   get: 
 *     summary: Get all users (Admin only)
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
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
 *           default: 20
 *         description: Number of users per page
 *       - in: query
 *         name: search
 *         schema: 
 *           type: string
 *         description: Search term for email, first name, or last name
 *       - in: query
 *         name: role
 *         schema: 
 *           type: string
 *           enum: [customer, admin, super_admin]
 *         description: Filter users by role
 *       - in: query
 *         name: isActive
 *         schema: 
 *           type: boolean
 *         description: Filter users by active status
 *     responses: 
 *       200: 
 *         description: List of users retrieved successfully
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
 *                     $ref: '#/components/schemas/User'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500: 
 *         description: Failed to fetch users
 */
// GET /api/v1/users - Get all users (Admin only)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = '1', limit = '20', search, role, isActive } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Build conditions
    const conditions = [];
    
    if (search) {
      const searchTerm = `%${search}%`;
      conditions.push(
        or(
          ilike(users.email, searchTerm),
          ilike(users.firstName, searchTerm),
          ilike(users.lastName, searchTerm),
          sql`CONCAT(${users.firstName}, ' ', ${users.lastName}) ILIKE ${searchTerm}`
        )!
      );
    }
    
    if (role) {
      const validRoles = ['customer', 'admin', 'super_admin'];
      if (validRoles.includes(role as string)) {
        conditions.push(eq(users.role, role as 'customer' | 'admin' | 'super_admin'));
      }
    }
    
    if (isActive !== undefined) {
      conditions.push(eq(users.isActive, isActive === 'true'));
    }

    const usersList = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        avatar: users.avatar,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(users.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json({
      success: true,
      data: usersList,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limitNum),
      },
    });
  } catch (error) {
    logger.error('Error fetching users:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch users' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users/{id}: 
 *   get: 
 *     summary: Get user by ID (Admin only)
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     parameters: 
 *       - in: path
 *         name: id
 *         required: true
 *         schema: 
 *           type: string
 *         description: User ID
 *     responses: 
 *       200: 
 *         description: User retrieved successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to fetch user
 */
// GET /api/v1/users/:id - Get user by ID (Admin only)
router.get('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        avatar: users.avatar,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error('Error fetching user:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch user' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users/{id}: 
 *   put: 
 *     summary: Update user by ID (Admin only)
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     parameters: 
 *       - in: path
 *         name: id
 *         required: true
 *         schema: 
 *           type: string
 *         description: User ID
 *     requestBody: 
 *       required: true
 *       content: 
 *         application/json: 
 *           schema: 
 *             type: object
 *             properties: 
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 maxLength: 20
 *                 nullable: true
 *               role:
 *                 type: string
 *                 enum: [customer, admin, super_admin]
 *               isActive:
 *                 type: boolean
 *             example: 
 *               firstName: "John"
 *               lastName: "Doe"
 *               phone: "+1234567890"
 *               role: "admin"
 *               isActive: true
 *     responses: 
 *       200: 
 *         description: User updated successfully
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
 *                   $ref: '#/components/schemas/User'
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to update user
 */
// PUT /api/v1/users/:id - Update user by ID (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, role, isActive } = req.body;

    // Check if user exists
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone || null;
    if (role !== undefined) {
      const validRoles = ['customer', 'admin', 'super_admin'];
      if (validRoles.includes(role)) {
        updateData.role = role;
      }
    }
    if (isActive !== undefined) updateData.isActive = isActive;

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        avatar: users.avatar,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    logger.error('Error updating user:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update user' },
    });
  }
});

/**
 * @swagger
 * /api/v1/users/{id}: 
 *   delete: 
 *     summary: Delete user by ID (Admin only)
 *     tags: [Users]
 *     security: 
 *       - bearerAuth: []
 *     parameters: 
 *       - in: path
 *         name: id
 *         required: true
 *         schema: 
 *           type: string
 *         description: User ID
 *     responses: 
 *       200: 
 *         description: User deleted successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400: 
 *         description: Cannot delete your own account
 *       403: 
 *         description: Cannot delete super admin account
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to delete user
 */
// DELETE /api/v1/users/:id - Delete user by ID (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    // Prevent self-deletion
    if (existing.id === req.user!.userId) {
      return res.status(400).json({
        success: false,
        error: { message: 'Cannot delete your own account' },
      });
    }

    // Prevent deleting super_admin
    if (existing.role === 'super_admin') {
      return res.status(403).json({
        success: false,
        error: { message: 'Cannot delete super admin account' },
      });
    }

    await db
      .delete(users)
      .where(eq(users.id, id));

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    logger.error('Error deleting user:', { error });
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete user' },
    });
  }
});

export default router;

