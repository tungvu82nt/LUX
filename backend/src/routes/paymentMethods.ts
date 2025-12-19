import { Router } from 'express';
import { db } from '../db/index.js';
import { orders } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../middlewares/authMiddleware.js';
import paymentMethodsService from '../services/paymentMethodsService.js';
import logger from '../utils/logger.js';

const router = Router();

/**
 * POST /api/v1/payment/confirm-bank-transfer
 * Confirm bank transfer payment (Admin or WebHook)
 */
router.post('/confirm-bank-transfer/:orderId', authenticate, async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user!.userId;
    
    // Verify order belongs to user (or admin in future)
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
      .limit(1);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { message: 'Order not found' },
      });
    }
    
    if (order.paymentMethod !== 'bank_transfer') {
      return res.status(400).json({
        success: false,
        error: { message: 'This order does not use bank transfer payment' },
      });
    }
    
    if (order.paidAt) {
      return res.status(400).json({
        success: false,
        error: { message: 'Order already paid' },
      });
    }
    
    // Confirm payment
    await paymentMethodsService.confirmBankTransferPayment(orderId);
    
    logger.info(`Bank transfer payment confirmed for order ${orderId}`);
    
    return res.json({
      success: true,
      message: 'Payment confirmed successfully',
    });
  } catch (error) {
    logger.error('Error confirming bank transfer:', { error });
    return res.status(500).json({
      success: false,
      error: { message: 'Failed to confirm payment' },
    });
  }
});

/**
 * GET /api/v1/payment/bank-info
 * Get bank account information for bank transfers
 */
router.get('/bank-info', async (req, res) => {
  try {
    const bankInfo = await paymentMethodsService.getBankAccountInfo();
    
    return res.json({
      success: true,
      data: bankInfo,
    });
  } catch (error) {
    logger.error('Error fetching bank info:', { error });
    return res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch bank info' },
    });
  }
});

export default router;
