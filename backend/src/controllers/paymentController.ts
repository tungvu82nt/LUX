import { Request, Response } from 'express';
import stripeService from '../services/stripeService.js';
import { db } from '../db/index.js';
import { orders, orderItems, products, users } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import logger from '../utils/logger.js';
import { formatZodErrors } from '../utils/errorUtils.js';

// Schema for create payment request
const createPaymentSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  successUrl: z.string().url('Invalid success URL'),
  cancelUrl: z.string().url('Invalid cancel URL'),
});

class PaymentController {
  /**
   * Create a Stripe checkout session for an order
   */
  async createCheckoutSession(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { orderId, successUrl, cancelUrl } = createPaymentSchema.parse(req.body);

      // Verify the order exists and belongs to the user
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

      // Get order items with product details
      const items = await db
        .select({
          productId: orderItems.productId,
          name: orderItems.productName,
          quantity: orderItems.quantity,
          price: orderItems.price,
          image: orderItems.productImage,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      // Get user email
      const [user] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: { message: 'User not found' },
        });
      }

      // Create checkout session
      const checkoutSession = await stripeService.createCheckoutSession({
        orderId,
        amount: parseFloat(order.total),
        currency: 'usd',
        customerEmail: user.email,
        successUrl,
        cancelUrl,
        orderItems: items.map(item => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          price: parseFloat(item.price),
          image: item.image ?? undefined,
        })),
      });

      return res.json({
        success: true,
        data: checkoutSession,
      });
    } catch (error) {
      logger.error('Error creating checkout session:', { error });
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: 'Validation error', details: formatZodErrors(error) },
        });
      }
      return res.status(500).json({
        success: false,
        error: { message: 'Failed to create checkout session' },
      });
    }
  }

  /**
   * Handle Stripe webhook events
   */
  async handleWebhook(req: Request, res: Response) {
    const sig = req.headers['stripe-signature'];

    if (!sig) {
      return res.status(400).send('Missing Stripe signature');
    }

    try {
      const event = stripeService.verifyWebhookSignature(
        Buffer.from(JSON.stringify(req.body)),
        sig
      );

      await stripeService.handleWebhook(event);

      return res.json({ received: true });
    } catch (error) {
      logger.error('Error handling Stripe webhook:', { error });
      return res.status(400).send(`Webhook Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get payment status for an order
   */
  async getPaymentStatus(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { orderId } = req.params;

      // Verify the order exists and belongs to the user
      const [order] = await db
        .select({
          id: orders.id,
          status: orders.status,
          paidAt: orders.paidAt,
        })
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
        .limit(1);

      if (!order) {
        return res.status(404).json({
          success: false,
          error: { message: 'Order not found' },
        });
      }

      return res.json({
        success: true,
        data: {
          orderId: order.id,
          status: order.status,
          isPaid: !!order.paidAt,
          paidAt: order.paidAt,
        },
      });
    } catch (error) {
      logger.error('Error getting payment status:', { error });
      return res.status(500).json({
        success: false,
        error: { message: 'Failed to get payment status' },
      });
    }
  }
}

// Export singleton instance
export default new PaymentController();
