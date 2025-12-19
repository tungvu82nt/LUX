import express from 'express';
import { orderController } from '../controllers/orderController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ============== PUBLIC ROUTES ==============
// Order tracking - accessible without authentication
router.get('/track/:orderId', orderController.trackOrder);

// ============== PROTECTED ROUTES ==============
// User's orders
router.get('/my', authenticate, orderController.getMyOrders);
router.get('/my/:orderId', authenticate, orderController.getOrderById);

// Admin routes would go here with additional admin authentication middleware
// For example:
// router.put('/:orderId/status', authenticate, isAdmin, orderController.updateOrderStatus);

// API Documentation
/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management and tracking
 */

/**
 * @swagger
 * /api/order/track/{orderId}:
 *   get:
 *     summary: Track order status
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID to track
 *     responses:
 *       200:
 *         description: Order tracking information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *                     trackingHistory:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                             enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
 *                           date:
 *                             type: string
 *                             format: date-time
 *                           message:
 *                             type: string
 *       404:
 *         description: Order not found
 */

/**
 * @swagger
 * /api/order/my:
 *   get:
 *     summary: Get authenticated user's orders
 *     tags: [Orders]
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
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
 *         description: Filter orders by status
 *     responses:
 *       200:
 *         description: List of user's orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     orders:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Order'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         currentPage:
 *                           type: number
 *                         pageSize:
 *                           type: number
 *                         totalItems:
 *                           type: number
 *                         totalPages:
 *                           type: number
 */

/**
 * @swagger
 * /api/order/my/{orderId}:
 *   get:
 *     summary: Get order details by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 */

export default router;
