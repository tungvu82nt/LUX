import { Router } from 'express';
import paymentController from '../controllers/paymentController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { apiLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Payment
 *   description: Payment processing endpoints
 */

/**
 * @swagger
 * /api/v1/payment/checkout:
 *   post:
 *     summary: Create a Stripe checkout session for an order
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId:
 *                 type: string
 *                 format: uuid
 *                 description: Order ID for which to create checkout session
 *               successUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL to redirect after successful payment
 *               cancelUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL to redirect after cancelled payment
 *             required:
 *               - orderId
 *               - successUrl
 *               - cancelUrl
 *     responses:
 *       200:
 *         description: Checkout session created successfully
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
 *                     id:
 *                       type: string
 *                       description: Stripe checkout session ID
 *                     url:
 *                       type: string
 *                       format: uri
 *                       description: Stripe checkout URL
 *       400:
 *         description: Validation error
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/checkout', authenticate, paymentController.createCheckoutSession);

/**
 * @swagger
 * /api/v1/payment/status/{orderId}:
 *   get:
 *     summary: Get payment status for an order
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID to check payment status
 *     responses:
 *       200:
 *         description: Payment status retrieved successfully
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
 *                     orderId:
 *                       type: string
 *                       format: uuid
 *                       description: Order ID
 *                     status:
 *                       type: string
 *                       description: Order status
 *                       enum: [pending, processing, shipped, delivered, cancelled]
 *                     isPaid:
 *                       type: boolean
 *                       description: Whether payment has been made
 *                     paidAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                       description: Payment completion timestamp
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/status/:orderId', authenticate, paymentController.getPaymentStatus);

/**
 * @swagger
 * /api/v1/payment/webhook:
 *   post:
 *     summary: Handle Stripe webhook events
 *     tags: [Payment]
 *     description: Endpoint for Stripe to send payment events (not for public use)
 *     security:
 *       - {}
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Stripe webhook event payload
 *     responses:
 *       200:
 *         description: Webhook processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 received:
 *                   type: boolean
 *       400:
 *         description: Invalid webhook signature or payload
 *       500:
 *         description: Internal server error
 */
router.post('/webhook', paymentController.handleWebhook);

export default router;
