import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { orders, orderItems, products, addresses, users, productImages } from '../db/schema.js';
import { eq, desc, and, sql, inArray } from 'drizzle-orm';
import { z } from 'zod';
import logger from '../utils/logger.js';
import paymentMethodsService from '../services/paymentMethodsService.js';
import socketService from '../services/socketService.js';

// Order creation validation schema
const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid('Invalid product ID'),
    quantity: z.number().int().positive('Quantity must be positive'),
  })).min(1, 'Order must have at least one item'),
  shippingAddressId: z.string().uuid('Invalid address ID').optional(),
  shippingAddress: z.object({
    fullName: z.string().min(1).max(200),
    phone: z.string().min(1).max(20),
    addressLine1: z.string().min(1).max(255),
    addressLine2: z.string().max(255).optional().nullable(),
    city: z.string().min(1).max(100),
    state: z.string().max(100).optional().nullable(),
    postalCode: z.string().max(20).optional().nullable(),
    country: z.string().max(100).default('Vietnam'),
  }).optional(),
  notes: z.string().optional().nullable(),
  shippingFee: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  paymentMethod: z.enum(['cod', 'bank_transfer', 'stripe']).default('cod'),
  bankTransferDetails: z.object({
    bankName: z.string().optional(),
    accountNumber: z.string().optional(),
    accountHolder: z.string().optional(),
    transferNote: z.string().optional(),
  }).optional(),
});

// Update order status schema
const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

// Generate unique order number
function generateOrderNumber(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `LUX-${timestamp}-${random}`;
}

class OrdersController {
  /**
   * Create new order
   */
  async createOrder(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const validatedData = createOrderSchema.parse(req.body);

      // Validate and fetch products
      const productIds = validatedData.items.map(item => item.productId);
      const productsList = await db
        .select()
        .from(products)
        .where(inArray(products.id, productIds));

      if (productsList.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          error: { message: 'One or more products not found' },
        });
      }

      // Validate stock and calculate totals
      let subtotal = 0;
      const orderItemsData = [];

      for (const item of validatedData.items) {
        const product = productsList.find(p => p.id === item.productId);
        if (!product) {
          return res.status(400).json({
            success: false,
            error: { message: `Product ${item.productId} not found` },
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            error: { 
              message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
            },
          });
        }

        const price = parseFloat(product.price);
        const itemSubtotal = price * item.quantity;
        subtotal += itemSubtotal;

        // Get product image
        const [firstImage] = await db
          .select()
          .from(productImages)
          .where(eq(productImages.productId, product.id))
          .orderBy(productImages.sortOrder)
          .limit(1);

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productImage: firstImage?.url || null,
          price: product.price,
          quantity: item.quantity,
          subtotal: itemSubtotal.toString(),
        });
      }

      const shippingFee = validatedData.shippingFee || 0;
      const discount = validatedData.discount || 0;
      const total = subtotal + shippingFee - discount;

      // Handle shipping address
      let shippingAddressId = validatedData.shippingAddressId || null;

      if (!shippingAddressId && validatedData.shippingAddress) {
        const [newAddress] = await db
          .insert(addresses)
          .values({
            userId,
            fullName: validatedData.shippingAddress.fullName,
            phone: validatedData.shippingAddress.phone,
            addressLine1: validatedData.shippingAddress.addressLine1,
            addressLine2: validatedData.shippingAddress.addressLine2 || null,
            city: validatedData.shippingAddress.city,
            state: validatedData.shippingAddress.state || null,
            postalCode: validatedData.shippingAddress.postalCode || null,
            country: validatedData.shippingAddress.country || 'Vietnam',
            isDefault: false,
          })
          .returning();
        
        shippingAddressId = newAddress.id;
      }

      // Validate shipping address exists
      if (shippingAddressId) {
        const [address] = await db
          .select()
          .from(addresses)
          .where(and(
            eq(addresses.id, shippingAddressId),
            eq(addresses.userId, userId)
          ))
          .limit(1);

        if (!address) {
          return res.status(400).json({
            success: false,
            error: { message: 'Shipping address not found or does not belong to user' },
          });
        }
      }

      // Create order
      const orderNumber = generateOrderNumber();
      
      // Prepare payment details
      const paymentMethod = validatedData.paymentMethod || 'cod';
      const paymentDetails = await paymentMethodsService.preparePaymentDetails(
        paymentMethod,
        orderNumber,
        validatedData.bankTransferDetails?.transferNote
      );
      
      const [newOrder] = await db
        .insert(orders)
        .values({
          orderNumber,
          userId,
          status: 'pending',
          subtotal: subtotal.toString(),
          shippingFee: shippingFee.toString(),
          discount: discount.toString(),
          total: total.toString(),
          shippingAddressId,
          notes: validatedData.notes || null,
          paymentMethod,
          paymentDetails,
        })
        .returning();

      // Create order items and update stock
      for (const itemData of orderItemsData) {
        await db.insert(orderItems).values({
          orderId: newOrder.id,
          productId: itemData.productId,
          productName: itemData.productName,
          productImage: itemData.productImage,
          price: itemData.price,
          quantity: itemData.quantity,
          subtotal: itemData.subtotal,
        });

        const item = validatedData.items.find(i => i.productId === itemData.productId);
        if (item) {
          const product = productsList.find(p => p.id === itemData.productId);
          if (product) {
            const newStock = product.stock - item.quantity;
            await db
              .update(products)
              .set({ stock: newStock })
              .where(eq(products.id, itemData.productId));
          }
        }
      }

      // Fetch complete order
      const [completeOrder] = await db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          status: orders.status,
          subtotal: orders.subtotal,
          shippingFee: orders.shippingFee,
          discount: orders.discount,
          total: orders.total,
          notes: orders.notes,
          paymentMethod: orders.paymentMethod,
          paymentDetails: orders.paymentDetails,
          createdAt: orders.createdAt,
          shippingAddress: {
            id: addresses.id,
            fullName: addresses.fullName,
            phone: addresses.phone,
            addressLine1: addresses.addressLine1,
            addressLine2: addresses.addressLine2,
            city: addresses.city,
            state: addresses.state,
            postalCode: addresses.postalCode,
            country: addresses.country,
          },
        })
        .from(orders)
        .leftJoin(addresses, eq(orders.shippingAddressId, addresses.id))
        .where(eq(orders.id, newOrder.id))
        .limit(1);

      const orderItemsList = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, newOrder.id));

      const orderData = {
        ...completeOrder,
        userId, // Add userId for WebSocket notification to user
        items: orderItemsList,
      };

      // Send real-time notification to Admin
      try {
        socketService.notifyNewOrder(orderData);
      } catch (socketError) {
        logger.error('Failed to send socket notification:', { socketError });
        // Don't fail the request if socket notification fails
      }

      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: orderData,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Validation error',
            details: error.issues,
          },
        });
      }
      logger.error('Error creating order:', { error });
      res.status(500).json({
        success: false,
        error: { message: 'Failed to create order' },
      });
    }
  }

  /**
   * Get orders (user's own or all for admin)
   */
  async getOrders(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'admin' || req.user!.role === 'super_admin';
      const { 
        page = '1', 
        limit = '10', 
        status,
        search,
        startDate,
        endDate,
      } = req.query;

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const offset = (pageNum - 1) * limitNum;

      // Build conditions
      const conditions = [];
      if (!isAdmin) {
        conditions.push(eq(orders.userId, userId));
      }
      if (status) {
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (validStatuses.includes(status as string)) {
          conditions.push(
            eq(orders.status, status as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled')
          );
        }
      }
      
      // Date range filter
      if (startDate) {
        conditions.push(sql`${orders.createdAt} >= ${new Date(startDate as string)}`);
      }
      if (endDate) {
        const endDateObj = new Date(endDate as string);
        endDateObj.setHours(23, 59, 59, 999);
        conditions.push(sql`${orders.createdAt} <= ${endDateObj}`);
      }

      const ordersList = await db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          status: orders.status,
          subtotal: orders.subtotal,
          shippingFee: orders.shippingFee,
          discount: orders.discount,
          total: orders.total,
          paymentMethod: orders.paymentMethod,
          createdAt: orders.createdAt,
          user: {
            id: users.id,
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
          },
        })
        .from(orders)
        .leftJoin(users, eq(orders.userId, users.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(orders.createdAt))
        .limit(limitNum)
        .offset(offset);

      // Get total count
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .leftJoin(users, eq(orders.userId, users.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      res.json({
        success: true,
        data: ordersList,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: Number(count),
          totalPages: Math.ceil(Number(count) / limitNum),
        },
      });
    } catch (error) {
      logger.error('Error fetching orders:', { error });
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch orders' },
      });
    }
  }

  /**
   * Get single order by ID
   */
  async getOrderById(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'admin' || req.user!.role === 'super_admin';
      const { id } = req.params;

      const conditions = [eq(orders.id, id)];
      if (!isAdmin) {
        conditions.push(eq(orders.userId, userId));
      }

      const [order] = await db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          status: orders.status,
          subtotal: orders.subtotal,
          shippingFee: orders.shippingFee,
          discount: orders.discount,
          total: orders.total,
          notes: orders.notes,
          paymentMethod: orders.paymentMethod,
          paymentDetails: orders.paymentDetails,
          paidAt: orders.paidAt,
          shippedAt: orders.shippedAt,
          deliveredAt: orders.deliveredAt,
          cancelledAt: orders.cancelledAt,
          createdAt: orders.createdAt,
          shippingAddress: {
            id: addresses.id,
            fullName: addresses.fullName,
            phone: addresses.phone,
            addressLine1: addresses.addressLine1,
            addressLine2: addresses.addressLine2,
            city: addresses.city,
            state: addresses.state,
            postalCode: addresses.postalCode,
            country: addresses.country,
          },
        })
        .from(orders)
        .leftJoin(addresses, eq(orders.shippingAddressId, addresses.id))
        .where(and(...conditions))
        .limit(1);

      if (!order) {
        return res.status(404).json({
          success: false,
          error: { message: 'Order not found' },
        });
      }

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, id));

      res.json({
        success: true,
        data: {
          ...order,
          items,
        },
      });
    } catch (error) {
      logger.error('Error fetching order:', { error });
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch order' },
      });
    }
  }

  /**
   * Update order status (Admin only)
   */
  async updateOrderStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = updateOrderStatusSchema.parse(req.body);

      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, id))
        .limit(1);

      if (!order) {
        return res.status(404).json({
          success: false,
          error: { message: 'Order not found' },
        });
      }

      const updateData: any = { status, updatedAt: new Date() };

      // Set timestamps based on status
      if (status === 'shipped' && !order.shippedAt) {
        updateData.shippedAt = new Date();
      } else if (status === 'delivered' && !order.deliveredAt) {
        updateData.deliveredAt = new Date();
      } else if (status === 'cancelled' && !order.cancelledAt) {
        updateData.cancelledAt = new Date();
      }

      const [updatedOrder] = await db
        .update(orders)
        .set(updateData)
        .where(eq(orders.id, id))
        .returning();

      // Send real-time notification about status change
      try {
        socketService.notifyOrderStatusChange(
          { ...updatedOrder, userId: order.userId },
          order.status,
          status
        );
      } catch (socketError) {
        logger.error('Failed to send socket notification:', { socketError });
        // Don't fail the request if socket notification fails
      }

      res.json({
        success: true,
        data: updatedOrder,
        message: 'Order status updated successfully',
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Validation error',
            details: error.issues,
          },
        });
      }
      logger.error('Error updating order status:', { error });
      res.status(500).json({
        success: false,
        error: { message: 'Failed to update order status' },
      });
    }
  }
}

export default new OrdersController();
