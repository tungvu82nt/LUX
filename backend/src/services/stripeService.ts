import Stripe from 'stripe';
import config from '../config/index.js';
import { db } from '../db/index.js';
import { orders } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import logger from '../utils/logger.js';
import socketService from './socketService.js';

// Initialize Stripe with secret key if available
const stripe = config.stripeSecretKey ? new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-11-17.clover',
  typescript: true,
}) : null;

export interface CreateCheckoutSessionParams {
  orderId: string;
  amount: number;
  currency: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
  orderItems: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
}

class StripeService {
  /**
   * Create a Stripe Checkout Session for a customer to pay
   */
  async createCheckoutSession(params: CreateCheckoutSessionParams) {
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }
    
    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: params.orderItems.map(item => ({
          price_data: {
            currency: params.currency,
            product_data: {
              name: item.name,
              images: item.image ? [item.image] : undefined,
            },
            unit_amount: Math.round(item.price * 100), // Convert to cents
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${params.successUrl}?session_id={CHECKOUT_SESSION_ID}&order_id=${params.orderId}`,
        cancel_url: params.cancelUrl,
        customer_email: params.customerEmail,
        metadata: {
          order_id: params.orderId,
        },
      });

      return { sessionId: session.id, url: session.url };
    } catch (error) {
      logger.error('Error creating Stripe checkout session:', { error });
      throw error;
    }
  }

  /**
   * Retrieve a Checkout Session by ID
   */
  async getCheckoutSession(sessionId: string) {
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }
    
    try {
      return await stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
      logger.error('Error retrieving Stripe checkout session:', { error, sessionId });
      throw error;
    }
  }

  /**
   * Update order status to paid when payment is successful
   */
  async markOrderAsPaid(orderId: string, paymentId: string, amount: number) {
    try {
      await db
        .update(orders)
        .set({
          status: 'processing',
          paidAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      // Get the updated order details
      const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);

      // Send notification about payment confirmation
      if (updatedOrder) {
        socketService.notifyPaymentConfirmed(updatedOrder);
      }

      logger.info('Order marked as paid', { orderId, paymentId, amount });
      return true;
    } catch (error) {
      logger.error('Error marking order as paid:', { error, orderId });
      throw error;
    }
  }

  /**
   * Handle Stripe webhook events
   */
  async handleWebhook(event: Stripe.Event) {
    try {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          const orderId = session.metadata?.order_id;
          const paymentIntentId = session.payment_intent as string;
          const amount = session.amount_total || 0;

          if (!orderId) {
            logger.error('Order ID not found in Stripe session metadata');
            return;
          }

          await this.markOrderAsPaid(orderId, paymentIntentId, amount);
          break;
        }

        case 'payment_intent.succeeded': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          // Additional handling if needed
          break;
        }

        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          logger.error('Payment failed:', { paymentIntentId: paymentIntent.id, error: paymentIntent.last_payment_error });
          break;
        }

        default:
          logger.info(`Unhandled Stripe event type: ${event.type}`);
      }
    } catch (error) {
      logger.error('Error handling Stripe webhook:', { error, eventType: event.type });
      throw error;
    }
  }

  /**
   * Verify webhook signature to ensure it's from Stripe
   */
  verifyWebhookSignature(payload: Buffer, sig: string | string[]) {
    if (!stripe || !config.stripeWebhookSecret) {
      throw new Error('Stripe is not configured for webhook verification');
    }
    
    try {
      return stripe.webhooks.constructEvent(
        payload,
        Array.isArray(sig) ? sig[0] : sig,
        config.stripeWebhookSecret
      );
    } catch (error) {
      logger.error('Error verifying Stripe webhook signature:', { error });
      throw error;
    }
  }
}

// Export singleton instance
export default new StripeService();
