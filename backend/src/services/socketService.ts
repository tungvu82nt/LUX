import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import logger from '../utils/logger.js';

class SocketService {
  private io: Server | null = null;

  /**
   * Initialize Socket.IO server
   */
  initialize(httpServer: HTTPServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:8080'],
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    this.io.on('connection', (socket: Socket) => {
      logger.info('Socket client connected', { socketId: socket.id });

      // Admin joins admin room for notifications
      socket.on('join-admin', () => {
        socket.join('admin-room');
        logger.info('Admin joined notification room', { socketId: socket.id });
      });

      // Leave admin room
      socket.on('leave-admin', () => {
        socket.leave('admin-room');
        logger.info('Admin left notification room', { socketId: socket.id });
      });

      // User joins their personal room for notifications
      socket.on('join-user', (data: { userId: string }) => {
        if (data.userId) {
          socket.join(`user-${data.userId}`);
          logger.info('User joined personal room', { socketId: socket.id, userId: data.userId });
        }
      });

      // User leaves their personal room
      socket.on('leave-user', (data: { userId: string }) => {
        if (data.userId) {
          socket.leave(`user-${data.userId}`);
          logger.info('User left personal room', { socketId: socket.id, userId: data.userId });
        }
      });

      socket.on('disconnect', () => {
        logger.info('Socket client disconnected', { socketId: socket.id });
      });
    });

    logger.info('Socket.IO server initialized');
  }

  /**
   * Get Socket.IO instance
   */
  getIO(): Server {
    if (!this.io) {
      throw new Error('Socket.IO not initialized. Call initialize() first.');
    }
    return this.io;
  }

  /**
   * Send notification to all admins
   */
  notifyAdmins(event: string, data: any) {
    if (!this.io) {
      logger.warn('Socket.IO not initialized, skipping notification');
      return;
    }

    this.io.to('admin-room').emit(event, data);
    logger.info('Notification sent to admins', { event, data });
  }

  /**
   * Send notification to a specific user
   */
  notifyUser(userId: string, event: string, data: any) {
    if (!this.io) {
      logger.warn('Socket.IO not initialized, skipping user notification');
      return;
    }

    this.io.to(`user-${userId}`).emit(event, data);
    logger.info('Notification sent to user', { userId, event, data });
  }

  /**
   * Broadcast to all connected clients
   */
  broadcast(event: string, data: any) {
    if (!this.io) {
      logger.warn('Socket.IO not initialized, skipping broadcast');
      return;
    }

    this.io.emit(event, data);
    logger.info('Broadcast sent', { event, data });
  }

  /**
   * Notify about new order
   */
  notifyNewOrder(order: any) {
    // Notify admins
    this.notifyAdmins('new-order', {
      type: 'new-order',
      title: '🛍️ Đơn hàng mới!',
      message: `Đơn hàng ${order.orderNumber} - Phương thức: ${this.getPaymentMethodLabel(order.paymentMethod)}`,
      order,
      timestamp: new Date(),
    });

    // Notify the user who placed the order
    if (order.userId) {
      this.notifyUser(order.userId, 'order-created', {
        type: 'order-created',
        title: '✅ Đặt hàng thành công!',
        message: `Đơn hàng ${order.orderNumber} đã được tạo`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Notify about payment confirmation
   */
  notifyPaymentConfirmed(order: any) {
    // Notify admins
    this.notifyAdmins('payment-confirmed', {
      type: 'payment-confirmed',
      title: '✅ Thanh toán đã xác nhận',
      message: `Đơn hàng ${order.orderNumber} đã được thanh toán`,
      order,
      timestamp: new Date(),
    });

    // Notify the customer
    if (order.userId) {
      this.notifyUser(order.userId, 'payment-confirmed', {
        type: 'payment-confirmed',
        title: '✅ Thanh toán thành công!',
        message: `Thanh toán cho đơn hàng ${order.orderNumber} đã được xác nhận`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Notify about order status change
   */
  notifyOrderStatusChange(order: any, oldStatus: string, newStatus: string) {
    // Notify admins
    this.notifyAdmins('order-status-changed', {
      type: 'order-status-changed',
      title: '📦 Trạng thái đơn hàng thay đổi',
      message: `Đơn hàng ${order.orderNumber}: ${oldStatus} → ${newStatus}`,
      order,
      oldStatus,
      newStatus,
      timestamp: new Date(),
    });

    // Notify the customer
    if (order.userId) {
      this.notifyUser(order.userId, 'order-status-changed', {
        type: 'order-status-changed',
        title: '📦 Cập nhật đơn hàng',
        message: `Đơn hàng ${order.orderNumber} đã chuyển sang: ${this.getStatusLabel(newStatus)}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        oldStatus,
        newStatus,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Notify cart update (for multi-device sync)
   */
  notifyCartUpdated(userId: string) {
    if (userId) {
      this.notifyUser(userId, 'cart-updated', {
        type: 'cart-updated',
        userId,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Notify about new review (for admin)
   */
  notifyNewReview(review: any) {
    // Notify admins about new review for moderation
    this.notifyAdmins('new-review', {
      type: 'new-review',
      title: '📝 Đánh giá mới!',
      message: `Sản phẩm ${review.productId}: ${review.rating} sao`,
      review,
      timestamp: new Date(),
    });
  }

  /**
   * Notify about wishlist update (for multi-device sync)
   */
  notifyWishlistUpdated(userId: string) {
    if (userId) {
      this.notifyUser(userId, 'wishlist-updated', {
        type: 'wishlist-updated',
        userId,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Get payment method label in Vietnamese
   */
  private getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      cod: 'COD (Thanh toán khi nhận hàng)',
      bank_transfer: 'Chuyển khoản ngân hàng',
      stripe: 'Thanh toán online (Stripe)',
    };
    return labels[method] || method;
  }

  /**
   * Get status label in Vietnamese
   */
  private getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Chờ xử lý',
      processing: 'Đang xử lý',
      shipped: 'Đang giao hàng',
      delivered: 'Đã giao hàng',
      cancelled: 'Đã hủy',
    };
    return labels[status] || status;
  }
}

export default new SocketService();

