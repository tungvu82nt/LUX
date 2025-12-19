import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { orders, orderItems } from '../db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import { z } from 'zod';
import socketService from '../services/socketService.js';

// Zod enum for order status
const orderStatusZodEnum = z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);

// Schemas for validation
const getOrdersSchema = z.object({
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(10),
  status: z.optional(orderStatusZodEnum),
});

const getOrderByIdSchema = z.object({
  orderId: z.string().uuid(),
});

const updateOrderStatusSchema = z.object({
  status: orderStatusZodEnum,
  notes: z.string().optional(),
});

export const orderController = {
  /**
   * Get all orders for the authenticated user
   */
  async getMyOrders(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { page, limit, status } = getOrdersSchema.parse(req.query);
      
      // Calculate offset
      const offset = (page - 1) * limit;
      
      // Build conditions
      const conditions = [eq(orders.userId, userId)];
      if (status) {
        conditions.push(eq(orders.status, status));
      }
      
      // Get orders with count
      const userOrders = await db.select()
        .from(orders)
        .where(and(...conditions))
        .offset(offset)
        .limit(limit)
        .orderBy(desc(orders.createdAt));
      
      const total = await db.select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(and(...conditions));
      
      return res.json({
        success: true,
        data: {
          orders: userOrders,
          pagination: {
            currentPage: page,
            pageSize: limit,
            totalItems: total[0].count,
            totalPages: Math.ceil(total[0].count / limit),
          },
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to get orders',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },
  
  /**
   * Get a single order by ID for the authenticated user
   */
  async getOrderById(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { orderId } = getOrderByIdSchema.parse(req.params);
      
      // Get order with items
      const order = await db.select()
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
        .limit(1);
      
      if (!order.length) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }
      
      // Get order items
      const items = await db.select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));
      
      return res.json({
        success: true,
        data: {
          ...order[0],
          items,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to get order details',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },
  
  /**
   * Update order status (for admin use)
   */
  async updateOrderStatus(req: Request, res: Response) {
    try {
      const { orderId } = getOrderByIdSchema.parse(req.params);
      const { status, notes } = updateOrderStatusSchema.parse(req.body);
      
      // Check if order exists
      const existingOrder = await db.select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);
      
      if (!existingOrder.length) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }
      
      // Update order status
      const updateData: any = {
        status,
        updatedAt: new Date(),
      };
      
      // Update timestamps based on status
      if (status === 'shipped' && !existingOrder[0].shippedAt) {
        updateData.shippedAt = new Date();
      } else if (status === 'delivered' && !existingOrder[0].deliveredAt) {
        updateData.deliveredAt = new Date();
      } else if (status === 'cancelled' && !existingOrder[0].cancelledAt) {
        updateData.cancelledAt = new Date();
      }
      
      // Update notes if provided
      if (notes) {
        updateData.notes = notes;
      }
      
      const updatedOrder = await db.update(orders)
        .set(updateData)
        .where(eq(orders.id, orderId))
        .returning();
      
      // Send notification about order status change
      socketService.notifyOrderStatusChange(updatedOrder[0], existingOrder[0].status, status);
      
      return res.json({
        success: true,
        data: updatedOrder[0],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update order status',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },
  
  /**
   * Get order tracking information
   */
  async trackOrder(req: Request, res: Response) {
    try {
      const { orderId } = getOrderByIdSchema.parse(req.params);
      
      // Get order details with items
      const order = await db.select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);
      
      if (!order.length) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }
      
      // Get order items
      const items = await db.select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));
      
      // Create tracking history
      const trackingHistory = [];
      
      trackingHistory.push({
        status: 'pending',
        date: order[0].createdAt,
        message: 'Order has been created',
      });
      
      if (order[0].status === 'processing' || 
          order[0].status === 'shipped' || 
          order[0].status === 'delivered' || 
          order[0].status === 'cancelled') {
        trackingHistory.push({
          status: 'processing',
          date: order[0].createdAt, // We can add a processing timestamp if needed
          message: 'Order is being processed',
        });
      }
      
      if (order[0].shippedAt && 
          (order[0].status === 'shipped' || 
           order[0].status === 'delivered')) {
        trackingHistory.push({
          status: 'shipped',
          date: order[0].shippedAt,
          message: 'Order has been shipped',
        });
      }
      
      if (order[0].deliveredAt && order[0].status === 'delivered') {
        trackingHistory.push({
          status: 'delivered',
          date: order[0].deliveredAt,
          message: 'Order has been delivered',
        });
      }
      
      if (order[0].cancelledAt && order[0].status === 'cancelled') {
        trackingHistory.push({
          status: 'cancelled',
          date: order[0].cancelledAt,
          message: 'Order has been cancelled',
        });
      }
      
      // Sort tracking history by date
      trackingHistory.sort((a, b) => {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });
      
      return res.json({
        success: true,
        data: {
          order: {
            ...order[0],
            items,
          },
          trackingHistory,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to track order',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },
};
