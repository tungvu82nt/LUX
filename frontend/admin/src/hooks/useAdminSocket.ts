import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';

interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string | null;
  country: string;
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  price: string;
  quantity: number;
  subtotal: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: string;
  shippingFee: string;
  discount: string;
  total: string;
  paidAt: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
}

interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface OrderNotification {
  type: string;
  title: string;
  message: string;
  order: Order;
  review?: Review;
  timestamp: Date;
}

const SOCKET_URL = 'http://localhost:3000';

export const useAdminSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  useEffect(() => {
    // Create socket connection
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socketInstance.on('connect', () => {
      console.log('✅ Socket connected:', socketInstance.id);
      setIsConnected(true);
      
      // Join admin room
      socketInstance.emit('join-admin');
    });

    socketInstance.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    // Listen for new orders
    socketInstance.on('new-order', (notification: OrderNotification) => {
      console.log('🛍️ New order notification:', notification);
      
      // Add to notifications list
      setNotifications(prev => [notification, ...prev]);
      
      // Increment counter
      setNewOrdersCount(prev => prev + 1);
      
      // Show toast notification
      toast.success(notification.title, {
        description: notification.message,
        duration: 5000,
        action: {
          label: 'Xem đơn hàng',
          onClick: () => {
            window.location.href = `/orders`;
          },
        },
      });

      // Play notification sound
      playNotificationSound();
    });

    // Listen for payment confirmations
    socketInstance.on('payment-confirmed', (notification: OrderNotification) => {
      console.log('✅ Payment confirmed:', notification);
      
      setNotifications(prev => [notification, ...prev]);
      
      toast.info(notification.title, {
        description: notification.message,
        duration: 4000,
      });
    });

    // Listen for order status changes
    socketInstance.on('order-status-changed', (notification: OrderNotification) => {
      console.log('📦 Order status changed:', notification);
      
      setNotifications(prev => [notification, ...prev]);
      
      toast.info(notification.title, {
        description: notification.message,
        duration: 3000,
      });
    });

    // Listen for new reviews
    socketInstance.on('new-review', (notification: OrderNotification) => {
      console.log('📝 New review:', notification);
      
      setNotifications(prev => [notification, ...prev]);
      setNewOrdersCount(prev => prev + 1);
      
      toast.info(notification.title, {
        description: notification.message,
        duration: 5000,
        action: {
          label: 'Xem đánh giá',
          onClick: () => {
            window.location.href = `/products/${notification.review?.productId}/reviews`;
          },
        },
      });

      // Play notification sound
      playNotificationSound();
    });

    // Set socket instance after all event listeners are set up
    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      socketInstance.emit('leave-admin');
      socketInstance.disconnect();
    };
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setNewOrdersCount(0);
  }, []);

  const markAsRead = useCallback((index: number) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
    setNewOrdersCount(prev => Math.max(0, prev - 1));
  }, []);

  return {
    socket,
    isConnected,
    notifications,
    newOrdersCount,
    clearNotifications,
    markAsRead,
  };
};

// Play notification sound
function playNotificationSound() {
  try {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (error) {
    console.error('Failed to play notification sound:', error);
  }
}
