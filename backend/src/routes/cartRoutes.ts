import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cartController.js';

const router = Router();

// Apply authentication middleware to all cart routes
router.use(authenticate);

/**
 * @route   GET /api/v1/cart
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/', getCart);

/**
 * @route   POST /api/v1/cart
 * @desc    Add item to cart
 * @access  Private
 * @body     { productId: string, quantity: number }
 */
router.post('/', addToCart);

/**
 * @route   PUT /api/v1/cart
 * @desc    Update cart item quantity
 * @access  Private
 * @body     { productId: string, quantity: number }
 */
router.put('/', updateCartItem);

/**
 * @route   DELETE /api/v1/cart/:productId
 * @desc    Remove item from cart
 * @access  Private
 */
router.delete('/:productId', removeFromCart);

/**
 * @route   DELETE /api/v1/cart
 * @desc    Clear entire cart
 * @access  Private
 */
router.delete('/', clearCart);

export default router;