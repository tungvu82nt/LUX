import { Router } from 'express';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';
import ordersController from '../controllers/ordersController.js';

const router = Router();

/**
 * @route   POST /api/v1/orders
 * @desc    Create new order
 * @access  Private
 */
router.post('/', authenticate, ordersController.createOrder);

/**
 * @route   GET /api/v1/orders
 * @desc    Get all orders (user's own or all for admin)
 * @access  Private
 */
router.get('/', authenticate, ordersController.getOrders);

/**
 * @route   GET /api/v1/orders/:id
 * @desc    Get single order by ID
 * @access  Private
 */
router.get('/:id', authenticate, ordersController.getOrderById);

/**
 * @route   PUT /api/v1/orders/:id/status
 * @desc    Update order status
 * @access  Admin only
 */
router.put('/:id/status', authenticate, requireAdmin, ordersController.updateOrderStatus);

export default router;
